import { NextRequest } from "next/server";
import { jsonSuccess, jsonError, withRateLimit } from "@/api/response";
import { fetchFormats } from "@/services/ytdlp";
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
      const formats = await fetchFormats(normalized);

      const videoFormats = formats.filter((f) => f.hasVideo);
      const audioFormats = formats.filter((f) => f.hasAudio && !f.hasVideo);
      const combined = formats.filter((f) => f.hasVideo && f.hasAudio);

      const presets = [
        {
          id: "best-mp4",
          label: "Best Quality (MP4)",
          formatId: "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
          type: "video" as const,
        },
        {
          id: "720p",
          label: "720p MP4",
          formatId: "bestvideo[height<=720][ext=mp4]+bestaudio/best[height<=720]",
          type: "video" as const,
        },
        {
          id: "480p",
          label: "480p MP4",
          formatId: "bestvideo[height<=480][ext=mp4]+bestaudio/best[height<=480]",
          type: "video" as const,
        },
        {
          id: "audio-best",
          label: "Best Audio (MP3)",
          formatId: "bestaudio/best",
          type: "audio" as const,
        },
      ];

      return jsonSuccess({
        formats,
        videoFormats,
        audioFormats,
        combined,
        presets,
      });
    } catch (err) {
      console.error("[formats]", err);
      return jsonError("Failed to fetch formats", 500);
    }
  });
}
