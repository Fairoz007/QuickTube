import { NextRequest } from "next/server";
import { jsonSuccess, jsonError, withRateLimit } from "@/api/response";
import { fetchVideoInfo } from "@/services/ytdlp";
import { isYouTubeUrl, sanitizeUrl } from "@/utils/url";
import { sanitizeInput } from "@/utils/sanitize";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    try {
      const body = await request.json();
      const url = sanitizeInput(body?.url || "");

      if (!url || !isYouTubeUrl(url)) {
        return jsonError("Valid YouTube URL is required", 400);
      }

      const normalized = sanitizeUrl(url);
      const info = await fetchVideoInfo(normalized);
      return jsonSuccess(info);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch video info";
      if (message.includes("timed out")) {
        return jsonError("Request timed out. Try again.", 504);
      }
      if (message.includes("Video unavailable") || message.includes("Private")) {
        return jsonError("Video is unavailable or private", 404);
      }
      console.error("[info]", err);
      return jsonError(
        "Could not fetch video information. Ensure yt-dlp is installed.",
        500
      );
    }
  });
}
