import { describe, expect, it, vi } from "vitest";
import { fetchAllowedTarget, MAX_REDIRECTS, rejectReason } from "./target";

const noHeaders = () => ({});

function redirect(location: string, status = 302): Response {
  return new Response(null, { status, headers: { location } });
}

function fetchSequence(responses: Response[]) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const impl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    const next = responses.shift();
    if (!next) throw new Error("unexpected extra fetch");
    return next;
  });
  return { impl: impl as unknown as typeof fetch, calls };
}

describe("rejectReason", () => {
  it("accepts an allowed media host", () => {
    expect(rejectReason(new URL("https://video.twimg.com/a.mp4"))).toBeNull();
    expect(rejectReason(new URL("https://p16-sign.tiktokcdn.com/x.jpg"))).toBeNull();
  });

  it("rejects hosts outside the allowlist, look-alikes, private hosts, ports and credentials", () => {
    expect(rejectReason(new URL("https://example.com/"))).toBe("Invalid URL domain");
    expect(rejectReason(new URL("https://eviltwimg.com/"))).toBe("Invalid URL domain");
    expect(rejectReason(new URL("http://127.0.0.1/"))).toBe("Invalid URL domain");
    expect(rejectReason(new URL("https://twimg.com:8443/"))).toBe("Invalid URL port");
    expect(rejectReason(new URL("https://u:p@twimg.com/"))).toBe("Invalid URL auth");
    expect(rejectReason(new URL("ftp://twimg.com/"))).toBe("Invalid URL scheme");
  });
});

describe("fetchAllowedTarget", () => {
  it("never lets fetch follow redirects on its own", async () => {
    const { impl, calls } = fetchSequence([new Response("ok", { status: 200 })]);
    await fetchAllowedTarget(new URL("https://pbs.twimg.com/a.jpg"), noHeaders, impl);
    expect(calls[0].init?.redirect).toBe("manual");
  });

  it("follows a redirect that stays on allowed hosts", async () => {
    const { impl, calls } = fetchSequence([
      redirect("https://v16.tiktokcdn.com/video.mp4"),
      new Response("video", { status: 200 }),
    ]);
    const result = await fetchAllowedTarget(new URL("https://www.tiktok.com/x"), noHeaders, impl);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.finalUrl.hostname).toBe("v16.tiktokcdn.com");
    expect(calls.map((c) => c.url)).toEqual(["https://www.tiktok.com/x", "https://v16.tiktokcdn.com/video.mp4"]);
  });

  it("resolves relative Location headers against the current URL", async () => {
    const { impl, calls } = fetchSequence([redirect("/media/b.jpg", 301), new Response("img")]);
    const result = await fetchAllowedTarget(new URL("https://i.redd.it/a"), noHeaders, impl);
    expect(result.ok).toBe(true);
    expect(calls[1].url).toBe("https://i.redd.it/media/b.jpg");
  });

  it("stops at a redirect to a host outside the allowlist without fetching it", async () => {
    const { impl, calls } = fetchSequence([redirect("https://attacker.example/payload")]);
    const result = await fetchAllowedTarget(new URL("https://www.reddit.com/out"), noHeaders, impl);
    expect(result).toEqual({ ok: false, status: 403, message: "Redirect blocked: Invalid URL domain" });
    expect(calls).toHaveLength(1);
  });

  it("stops at a redirect to a private address", async () => {
    const { impl, calls } = fetchSequence([redirect("http://169.254.169.254/latest/meta-data")]);
    const result = await fetchAllowedTarget(new URL("https://discord.com/x"), noHeaders, impl);
    expect(result.ok).toBe(false);
    expect(calls).toHaveLength(1);
  });

  it("gives up after MAX_REDIRECTS hops", async () => {
    const hops = Array.from({ length: MAX_REDIRECTS + 1 }, (_, i) => redirect(`https://i.redd.it/${i + 1}`));
    const { impl, calls } = fetchSequence(hops);
    const result = await fetchAllowedTarget(new URL("https://i.redd.it/0"), noHeaders, impl);
    expect(result).toEqual({ ok: false, status: 502, message: "Too many redirects" });
    expect(calls).toHaveLength(MAX_REDIRECTS + 1);
  });

  it("passes per-hop headers", async () => {
    const { impl, calls } = fetchSequence([new Response("ok")]);
    await fetchAllowedTarget(new URL("https://telesco.pe/f"), (u) => ({ "x-host": u.hostname }), impl);
    expect((calls[0].init?.headers as Record<string, string>)["x-host"]).toBe("telesco.pe");
  });
});
