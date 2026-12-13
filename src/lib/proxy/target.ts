// Target validation for the media proxy (/api/v1/extract/proxy).
//
// The proxy only fetches from SNS media hosts. Every hop of a redirect chain
// goes through the same checks, so an allowed host cannot bounce the proxy to
// an arbitrary site (security audit 2026-12-13, D:\dev\agents\reports).

export const ALLOWED_HOSTS = [
  "telesco.pe", "telegram.org",
  "twimg.com", "video.twimg.com", "pbs.twimg.com", "fxtwitter.com", "vxtwitter.com", "twitfix.com", "fixupx.com",
  "ddinstagram.com", "cdninstagram.com", "fbcdn.net", "fna.fbcdn.net",
  "tikwm.com", "tiktokv.com", "tiktok.com", "tiktokcdn.com", "tiktokcdn-us.com", "kktiktok.com",
  "redd.it", "redditstatic.com", "reddit.com", "rxddit.com", "spedit.com", "v.redd.it", "i.redd.it", "preview.redd.it", "external-preview.redd.it", "redditmedia.com",
  "pinimg.com", "pinterest.com",
  "bsky.social", "bsky.network", "bsky.app",
  "byteimg.com", "lemon8-app.com",
  "hdslb.com", "bilibili.com", "bilivideo.com",
  "discordapp.net", "discordapp.com", "discord.com",
  "threads.net", "threads.com",
];

export const MAX_REDIRECTS = 3;

const PRIVATE_IPV4_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
];

// IPv6 loopback, link-local, unique-local, and mapped IPv4-private ranges
const PRIVATE_IPV6_PATTERNS = [
  /^\[?::1\]?$/,           // loopback
  /^\[?fe80:/i,            // link-local
  /^\[?fc[0-9a-f]{2}:/i,  // unique-local fc00::/7
  /^\[?fd[0-9a-f]{2}:/i,  // unique-local fd00::/8
  /^\[?::ffff:127\./i,     // IPv4-mapped loopback
  /^\[?::ffff:10\./i,      // IPv4-mapped private
  /^\[?::ffff:192\.168\./i,
  /^\[?::ffff:172\.(1[6-9]|2\d|3[0-1])\./i,
];

export function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost") return true;
  if (PRIVATE_IPV4_PATTERNS.some((p) => p.test(host))) return true;
  if (PRIVATE_IPV6_PATTERNS.some((p) => p.test(host))) return true;
  return false;
}

export function isAllowedTarget(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  return ALLOWED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

/** Why a URL may not be proxied, or null when it may. */
export function rejectReason(url: URL): string | null {
  if (!["http:", "https:"].includes(url.protocol)) return "Invalid URL scheme";
  if (url.username || url.password) return "Invalid URL auth";
  if (url.port && url.port !== "80" && url.port !== "443") return "Invalid URL port";
  if (isPrivateHost(url.hostname) || !isAllowedTarget(url)) return "Invalid URL domain";
  return null;
}

export type ProxyFetchResult =
  | { ok: true; response: Response; finalUrl: URL }
  | { ok: false; status: number; message: string };

/**
 * Fetch `start`, following at most MAX_REDIRECTS redirects by hand. Each
 * Location is resolved against the current URL and must pass rejectReason;
 * otherwise the chain stops with 403 instead of being followed.
 */
export async function fetchAllowedTarget(
  start: URL,
  headersFor: (url: URL) => Record<string, string>,
  fetchImpl: typeof fetch = fetch,
): Promise<ProxyFetchResult> {
  let current = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const reason = rejectReason(current);
    if (reason) return { ok: false, status: 403, message: hop === 0 ? reason : `Redirect blocked: ${reason}` };

    const response = await fetchImpl(current.toString(), { headers: headersFor(current), redirect: "manual" });
    if (response.status < 300 || response.status >= 400) {
      return { ok: true, response, finalUrl: current };
    }

    const location = response.headers.get("location");
    if (!location) return { ok: true, response, finalUrl: current };
    try {
      current = new URL(location, current);
    } catch {
      return { ok: false, status: 502, message: "Invalid redirect location" };
    }
  }
  return { ok: false, status: 502, message: "Too many redirects" };
}
