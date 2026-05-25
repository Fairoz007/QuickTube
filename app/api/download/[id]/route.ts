import { NextRequest } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { jsonError, withRateLimit } from "@/api/response";
import { getJob, deleteJob } from "@/services/download";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withRateLimit(request, async () => {
    const job = getJob(id);
    if (!job) {
      return jsonError("Job not found", 404);
    }

    if (job.status !== "completed" || !job.filePath) {
      return jsonError("File not ready", 400, "NOT_READY");
    }

    try {
      const fileStat = await stat(job.filePath);
      const filename = job.filename || path.basename(job.filePath);
      const ext = path.extname(filename).toLowerCase();
      const mimeTypes: Record<string, string> = {
        ".mp4": "video/mp4",
        ".mp3": "audio/mpeg",
        ".webm": "video/webm",
        ".m4a": "audio/mp4",
        ".vtt": "text/vtt",
        ".srt": "application/x-subrip",
      };
      const contentType = mimeTypes[ext] || "application/octet-stream";

      const stream = createReadStream(job.filePath);
      const webStream = Readable.toWeb(stream) as ReadableStream;

      const deleteAfter = request.nextUrl.searchParams.get("cleanup") !== "false";

      stream.on("end", () => {
        if (deleteAfter) {
          setTimeout(() => deleteJob(id).catch(console.error), 5000);
        }
      });

      return new Response(webStream, {
        headers: {
          "Content-Type": contentType,
          "Content-Length": String(fileStat.size),
          "Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      console.error("[download stream]", err);
      return jsonError("File not found", 404);
    }
  });
}
