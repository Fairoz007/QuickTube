import { NextRequest } from "next/server";
import { jsonSuccess, jsonError, withRateLimit } from "@/api/response";
import { isYouTubeUrl, extractVideoId, sanitizeUrl } from "@/utils/url";
import { sanitizeInput } from "@/utils/sanitize";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    try {
      const body = await request.json();
      const url = sanitizeInput(body?.url || "");

      if (!url) {
        return jsonError("URL is required", 400, "MISSING_URL");
      }

      if (!isYouTubeUrl(url)) {
        return jsonSuccess({
          valid: false,
          isPlaylist: false,
          message: "Please enter a valid YouTube URL",
        });
      }

      let normalized: string;
      try {
        normalized = sanitizeUrl(url);
      } catch {
        return jsonSuccess({
          valid: false,
          isPlaylist: false,
          message: "Invalid URL format",
        });
      }

      const hasList = /[?&]list=/.test(normalized);
      const hasVideo = !!extractVideoId(normalized);
      const isPlaylist = hasList && !hasVideo;

      return jsonSuccess({
        valid: true,
        isPlaylist: !!isPlaylist && !extractVideoId(normalized),
        videoId: extractVideoId(normalized) || undefined,
        normalizedUrl: normalized,
      });
    } catch (err) {
      console.error("[validate]", err);
      return jsonError("Validation failed", 500);
    }
  });
}
