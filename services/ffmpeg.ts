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

export function findDownloadedFile(
  dir: string,
  baseName: string
): Promise<string | null> {
  return fs.readdir(dir).then((files) => {
    const match = files.find(
      (f) => f.startsWith(baseName) && !f.endsWith(".part")
    );
    return match ? path.join(dir, match) : null;
  });
}
