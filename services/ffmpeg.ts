import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import path from "path";
import { logger } from "@/utils/logger";

if (ffmpegStatic) {
  ffmpeg.setFfmpegPath(ffmpegStatic);
}
if (process.env.FFMPEG_PATH) {
  ffmpeg.setFfmpegPath(process.env.FFMPEG_PATH);
}

export interface ConvertOptions {
  inputPath: string;
  outputPath: string;
  toMp3?: boolean;
  onProgress?: (percent: number) => void;
}

export function convertToMp3(options: ConvertOptions): Promise<string> {
  const { inputPath, outputPath, onProgress } = options;
  return new Promise((resolve, reject) => {
    logger.info("FFmpeg MP3 conversion", { inputPath, outputPath });
    ffmpeg(inputPath)
      .audioCodec("libmp3lame")
      .audioBitrate(192)
      .format("mp3")
      .on("progress", (p) => {
        if (onProgress && p.percent) onProgress(Math.min(99, p.percent));
      })
      .on("end", () => resolve(outputPath))
      .on("error", (err) => reject(err))
      .save(outputPath);
  });
}

export function remuxToMp4(inputPath: string, outputPath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    logger.info("FFmpeg remux to MP4", { inputPath, outputPath });
    ffmpeg(inputPath)
      .outputOptions(["-c:v copy", "-c:a aac"])
      .on("end", () => resolve(outputPath))
      .on("error", (err) => reject(err))
      .save(outputPath);
  });
}

export function mergeVideoAudio(
  videoPath: string,
  audioPath: string,
  outputPath: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(videoPath)
      .input(audioPath)
      .outputOptions(["-c:v copy", "-c:a aac", "-shortest"])
      .on("progress", (p) => {
        if (onProgress && p.percent) onProgress(Math.min(99, p.percent));
      })
      .on("end", () => resolve(outputPath))
      .on("error", (err) => reject(err))
      .save(outputPath);
  });
}

import fs from "fs/promises";

/** yt-dlp intermediate files look like title.f395.mp4 */
const FORMAT_FRAGMENT = /\.f\d+\./;

async function pickLargestFile(dir: string, names: string[]): Promise<string> {
  let best = names[0];
  let bestSize = 0;
  for (const name of names) {
    const stat = await fs.stat(path.join(dir, name));
    if (stat.size > bestSize) {
      bestSize = stat.size;
      best = name;
    }
  }
  return path.join(dir, best);
}

export async function resolveDownloadedFile(
  dir: string,
  baseName: string,
  options: { video?: boolean } = {}
): Promise<string | null> {
  const files = await fs.readdir(dir);
  const candidates = files.filter(
    (f) =>
      f.startsWith(baseName) &&
      !f.endsWith(".part") &&
      !f.endsWith(".ytdl") &&
      !f.endsWith(".temp")
  );

  if (candidates.length === 0) return null;

  if (options.video) {
    const exactMp4 = candidates.find((f) => f === `${baseName}.mp4`);
    if (exactMp4) return path.join(dir, exactMp4);

    const mergedMp4 = candidates.filter(
      (f) => f.endsWith(".mp4") && !FORMAT_FRAGMENT.test(f)
    );
    if (mergedMp4.length > 0) {
      return pickLargestFile(dir, mergedMp4);
    }

    const videoParts = candidates.filter(
      (f) =>
        FORMAT_FRAGMENT.test(f) &&
        (f.endsWith(".mp4") || f.endsWith(".webm") || f.endsWith(".mkv"))
    );
    const audioParts = candidates.filter(
      (f) =>
        FORMAT_FRAGMENT.test(f) &&
        (f.endsWith(".m4a") || f.endsWith(".webm") || f.endsWith(".opus"))
    );

    if (videoParts.length > 0 && audioParts.length > 0) {
      const outputPath = path.join(dir, `${baseName}.mp4`);
      logger.info("Merging separate video/audio streams", { dir, baseName });
      await mergeVideoAudio(
        path.join(dir, videoParts[0]),
        path.join(dir, audioParts[0]),
        outputPath
      );
      return outputPath;
    }

    const anyMp4 = candidates.filter((f) => f.endsWith(".mp4"));
    if (anyMp4.length > 0) {
      return pickLargestFile(dir, anyMp4);
    }
  }

  const match = candidates.find((f) => !FORMAT_FRAGMENT.test(f)) ?? candidates[0];
  return path.join(dir, match);
}

/** @deprecated Use resolveDownloadedFile */
export function findDownloadedFile(
  dir: string,
  baseName: string
): Promise<string | null> {
  return resolveDownloadedFile(dir, baseName);
}
