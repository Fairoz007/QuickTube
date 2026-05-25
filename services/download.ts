import path from "path";
import os from "os";
import { v4 as uuidv4 } from "uuid";
import fs from "fs/promises";
import type { DownloadJob, DownloadRequest, JobStatus } from "@/api/types";
import { downloadMedia } from "@/services/ytdlp";
import { convertToMp3, remuxToMp4, resolveDownloadedFile } from "@/services/ffmpeg";
import { sanitizeFilename } from "@/utils/sanitize";
import { logger } from "@/utils/logger";
import { removeFile } from "@/utils/cleanup";

// Share job state across Next.js route bundles (dev splits modules per route).
const globalForJobs = globalThis as typeof globalThis & {
  __quicktubeJobs?: Map<string, DownloadJob>;
};

function getJobsMap(): Map<string, DownloadJob> {
  if (!globalForJobs.__quicktubeJobs) {
    globalForJobs.__quicktubeJobs = new Map();
  }
  return globalForJobs.__quicktubeJobs;
}

const jobs = getJobsMap();

export function getTempDir(): string {
  return process.env.TEMP_DIR || path.join(os.tmpdir(), "quicktube");
}

export function getJob(id: string): DownloadJob | undefined {
  return jobs.get(id);
}

export function getAllJobs(): DownloadJob[] {
  return Array.from(jobs.values()).sort((a, b) => b.createdAt - a.createdAt);
}

function updateJob(id: string, patch: Partial<DownloadJob>): DownloadJob {
  const job = jobs.get(id);
  if (!job) throw new Error("Job not found");
  const updated = { ...job, ...patch, updatedAt: Date.now() };
  jobs.set(id, updated);
  return updated;
}

export async function createDownloadJob(
  request: DownloadRequest,
  title?: string
): Promise<DownloadJob> {
  const id = uuidv4();
  const jobDir = path.join(getTempDir(), id);
  await fs.mkdir(jobDir, { recursive: true });

  const safeTitle = sanitizeFilename(title || "video");
  const job: DownloadJob = {
    id,
    status: "queued",
    progress: 0,
    message: "Queued",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  jobs.set(id, job);

  processDownload(id, request, jobDir, safeTitle).catch((err) => {
    logger.error("Download job failed", err);
    updateJob(id, {
      status: "failed",
      error: err instanceof Error ? err.message : "Download failed",
      message: "Failed",
    });
  });

  return job;
}

async function processDownload(
  id: string,
  request: DownloadRequest,
  jobDir: string,
  safeTitle: string
): Promise<void> {
  const { url, formatId, mediaType, subtitleLang } = request;
  const audioOnly = mediaType === "audio";
  const outputTemplate = path.join(jobDir, `${safeTitle}.%(ext)s`);

  updateJob(id, { status: "downloading", message: "Downloading...", progress: 5 });

  try {
    await downloadMedia({
      url,
      outputTemplate,
      formatId,
      audioOnly,
      subtitleLang: mediaType === "subtitle" ? subtitleLang : undefined,
      onProgress: (percent) => {
        updateJob(id, {
          progress: Math.min(70, percent * 0.7),
          message: `Downloading ${percent.toFixed(0)}%`,
        });
      },
    });

    let filePath = await resolveDownloadedFile(jobDir, safeTitle, {
      video: !audioOnly && mediaType === "video",
    });
    if (!filePath) {
      const files = await fs.readdir(jobDir);
      const mediaFile = files.find(
        (f) =>
          !f.endsWith(".part") &&
          (f.endsWith(".mp4") ||
            f.endsWith(".webm") ||
            f.endsWith(".m4a") ||
            f.endsWith(".mp3") ||
            f.endsWith(".vtt") ||
            f.endsWith(".srt"))
      );
      if (mediaFile) filePath = path.join(jobDir, mediaFile);
    }

    if (!audioOnly && mediaType === "video" && filePath && !filePath.endsWith(".mp4")) {
      const mp4Path = path.join(jobDir, `${safeTitle}.mp4`);
      updateJob(id, { status: "processing", message: "Converting to MP4...", progress: 80 });
      await remuxToMp4(filePath, mp4Path);
      if (filePath !== mp4Path) await removeFile(filePath);
      filePath = mp4Path;
    }

    if (!filePath) {
      throw new Error("Download completed but file not found");
    }

    if (audioOnly && !filePath.endsWith(".mp3")) {
      updateJob(id, { status: "processing", message: "Converting to MP3...", progress: 75 });
      const mp3Path = path.join(jobDir, `${safeTitle}.mp3`);
      await convertToMp3({
        inputPath: filePath,
        outputPath: mp3Path,
        onProgress: (p) =>
          updateJob(id, { progress: 75 + p * 0.2, message: `Converting ${p.toFixed(0)}%` }),
      });
      if (filePath !== mp3Path) await removeFile(filePath);
      filePath = mp3Path;
    }

    const stat = await fs.stat(filePath);
    const maxSize = parseInt(process.env.MAX_FILE_SIZE_BYTES || "2147483648", 10);
    if (stat.size > maxSize) {
      await fs.rm(jobDir, { recursive: true, force: true });
      throw new Error("File exceeds maximum allowed size");
    }

    updateJob(id, {
      status: "completed",
      progress: 100,
      message: "Ready",
      filename: path.basename(filePath),
      filePath,
      fileSize: stat.size,
    });
  } catch (err) {
    await fs.rm(jobDir, { recursive: true, force: true }).catch(() => {});
    throw err;
  }
}

export async function deleteJob(id: string): Promise<void> {
  const job = jobs.get(id);
  if (job?.filePath) {
    const dir = path.dirname(job.filePath);
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
  jobs.delete(id);
}

// Limit in-memory jobs
const MAX_JOBS = 100;
export function pruneJobs(): void {
  if (jobs.size <= MAX_JOBS) return;
  const sorted = getAllJobs();
  const toRemove = sorted.slice(MAX_JOBS);
  for (const job of toRemove) {
    deleteJob(job.id).catch(() => {});
  }
}
