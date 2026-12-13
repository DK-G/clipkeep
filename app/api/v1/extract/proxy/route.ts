import { NextRequest, NextResponse } from "next/server";
import { fetchAllowedTarget, rejectReason } from "@/lib/proxy/target";
import { checkProxyRateLimit, getClientKey } from "@/lib/rate-limit/extract";

function normalizeContentType(value: string | null): string {
  return (value || "application/octet-stream").split(";")[0].trim().toLowerCase();
}

function extensionFromContentType(contentType: string): string {
  switch (contentType) {
    case "video/mp4":
      return "mp4";
    case "video/webm":
      return "webm";
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "audio/mpeg":
      return "mp3";
    case "audio/mp4":
      return "m4a";
    case "application/vnd.apple.mpegurl":
    case "application/x-mpegurl":
      return "m3u8";
    default: {
      const slashIndex = contentType.indexOf("/");
      if (slashIndex >= 0 && slashIndex < contentType.length - 1) {
        return contentType.slice(slashIndex + 1).replace(/[^a-z0-9.+-]/gi, "") || "bin";
      }
      return "bin";
    }
  }
}

function upstreamHeaders(url: URL): Record<string, string> {
  const host = url.hostname.toLowerCase();
  const isTelegram = host === "telesco.pe" || host.endsWith(".telesco.pe") || host === "telegram.org" || host.endsWith(".telegram.org");
  const headers: Record<string, string> = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  };
  if (isTelegram) {
    headers["Referer"] = "https://t.me/";
    headers["Origin"] = "https://t.me/";
  }
  return headers;
}

/**
 * Proxy for SNS media URLs to bypass hotlinking restrictions.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawUrl = searchParams.get("url");

  if (!rawUrl) {
    return new NextResponse("Missing url parameter", { status: 400 });
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(rawUrl);
  } catch {
    return new NextResponse("Invalid URL format", { status: 400 });
  }

  const reason = rejectReason(targetUrl);
  if (reason) {
    return new NextResponse(reason, { status: 403 });
  }

  const rate = await checkProxyRateLimit(getClientKey(req));
  if (rate.limited) {
    return new NextResponse("Too many requests", {
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSec) },
    });
  }

  try {
    const result = await fetchAllowedTarget(targetUrl, upstreamHeaders);
    if (!result.ok) {
      return new NextResponse(result.message, { status: result.status });
    }
    const response = result.response;
    if (!response.ok) {
      return new NextResponse(`Upstream error: ${response.status}`, { status: response.status });
    }

    const contentType = normalizeContentType(response.headers.get("content-type"));
    const isDownload = searchParams.get("dl") === "1";

    const headersConfig: Record<string, string> = {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    };

    if (isDownload) {
      const ext = extensionFromContentType(contentType);
      headersConfig["Content-Disposition"] = `attachment; filename="clipkeep_media.${ext}"`;
    }

    return new NextResponse(response.body, {
      status: 200,
      headers: headersConfig,
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
