import { NextRequest } from "next/server";
import { jsonSuccess, jsonError } from "@/api/response";
import { getJob } from "@/services/download";

// Progress is polled frequently during downloads; exempt from the global API rate limit.
export async function GET(request: NextRequest) {
  const jobId = request.nextUrl.searchParams.get("jobId");
  if (!jobId) {
    return jsonError("jobId is required", 400);
  }

  const job = getJob(jobId);
  if (!job) {
    return jsonError("Job not found", 404);
  }

  return jsonSuccess({
    id: job.id,
    status: job.status,
    progress: job.progress,
    message: job.message,
    filename: job.filename,
    fileSize: job.fileSize,
    error: job.error,
  });
}
