import { NextRequest } from "next/server";
import { jsonSuccess, jsonError, withRateLimit } from "@/api/response";
import { createDownloadJob } from "@/services/download";
import { fetchVideoInfo } from "@/services/ytdlp";
import { isYouTubeUrl, sanitizeUrl } from "@/utils/url";
import { sanitizeInput } from "@/utils/sanitize";
import type { DownloadRequest, MediaType } from "@/api/types";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    try {
      const body = await request.json();
      const url = sanitizeInput(body?.url || "");
      const formatId = body?.formatId as string | undefined;
      const mediaType = (body?.mediaType || "video") as MediaType;
      const subtitleLang = body?.subtitleLang as string | undefined;

      if (!url || !isYouTubeUrl(url)) {
        return jsonError("Valid YouTube URL is required", 400);
      }

      const normalized = sanitizeUrl(url);
      let title = "video";
      try {
        const info = await fetchVideoInfo(normalized);
        title = info.title;
      } catch {
        // continue with default title
      }

      const downloadRequest: DownloadRequest = {
        url: normalized,
        formatId,
        mediaType,
        subtitleLang,
      };

      const job = await createDownloadJob(downloadRequest, title);
      return jsonSuccess({
        jobId: job.id,
        status: job.status,
        message: job.message,
      });
    } catch (err) {
      console.error("[download]", err);
      return jsonError(
        err instanceof Error ? err.message : "Failed to start download",
        500
      );
    }
  });
}
