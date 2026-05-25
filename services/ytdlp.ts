import ytdlp, { exec as ytdlpExec } from "yt-dlp-exec";
import ffmpegStatic from "ffmpeg-static";
import type { VideoFormat, VideoInfo, PlaylistEntry, SubtitleTrack } from "@/api/types";
import { logger } from "@/utils/logger";

const INFO_TIMEOUT_MS = parseInt(process.env.YTDLP_TIMEOUT_MS || "120000", 10);
const DOWNLOAD_TIMEOUT_MS = parseInt(
  process.env.YTDLP_DOWNLOAD_TIMEOUT_MS || "1800000",
  10
);
const MAX_RETRIES = parseInt(process.env.YTDLP_MAX_RETRIES || "2", 10);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type YtDlpJson = Record<string, any>;

function getBinaryOptions(): Record<string, unknown> {
  const opts: Record<string, unknown> = {
    noWarnings: true,
    noCallHome: true,
    preferFreeFormats: true,
  };
  if (process.env.YTDLP_PATH) {
    opts.binaryPath = process.env.YTDLP_PATH;
  }
  const ffmpegPath = process.env.FFMPEG_PATH || ffmpegStatic;
  if (ffmpegPath) {
    opts.ffmpegLocation = ffmpegPath;
  }
  return opts;
}

async function execWithRetry<T>(
  fn: () => Promise<T>,
  retries = MAX_RETRIES,
  timeoutMs = INFO_TIMEOUT_MS,
  onTimeout?: () => void
): Promise<T> {
  let lastError: Error | undefined;
  for (let i = 0; i <= retries; i++) {
    try {
      return await Promise.race([
        fn(),
        new Promise<never>((_, reject) =>
          setTimeout(() => {
            onTimeout?.();
            reject(new Error("yt-dlp operation timed out"));
          }, timeoutMs)
        ),
      ]);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      logger.warn(`yt-dlp attempt ${i + 1} failed:`, lastError.message);
      if (i < retries) await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw lastError ?? new Error("yt-dlp failed");
}

export async function fetchVideoInfo(url: string): Promise<VideoInfo> {
  const data = await execWithRetry(() =>
    ytdlp(url, {
      ...getBinaryOptions(),
      dumpSingleJson: true,
      skipDownload: true,
    } as Record<string, unknown>) as Promise<YtDlpJson>
  );

  return mapVideoInfo(data);
}

export async function fetchFormats(url: string): Promise<VideoFormat[]> {
  const data = await execWithRetry(() =>
    ytdlp(url, {
      ...getBinaryOptions(),
      dumpSingleJson: true,
      skipDownload: true,
    } as Record<string, unknown>) as Promise<YtDlpJson>
  );

  const formats: VideoFormat[] = (data.formats || [])
    .filter((f: YtDlpJson) => f.format_id && f.format_id !== "sb0")
    .map((f: YtDlpJson) => ({
      formatId: String(f.format_id),
      ext: f.ext || "unknown",
      resolution: f.resolution || undefined,
      fps: f.fps || undefined,
      vcodec: f.vcodec || undefined,
      acodec: f.acodec || undefined,
      filesize: f.filesize || undefined,
      filesizeApprox: f.filesize_approx || undefined,
      formatNote: f.format_note || undefined,
      qualityLabel: f.format || f.quality || undefined,
      hasVideo: f.vcodec !== "none" && !!f.vcodec,
      hasAudio: f.acodec !== "none" && !!f.acodec,
    }))
    .filter((f: VideoFormat) => f.hasVideo || f.hasAudio);

  return dedupeFormats(formats);
}

function dedupeFormats(formats: VideoFormat[]): VideoFormat[] {
  const seen = new Set<string>();
  return formats.filter((f) => {
    const key = `${f.resolution}-${f.ext}-${f.hasVideo}-${f.hasAudio}`;
    if (seen.has(key) && !f.formatNote?.includes("premium")) return false;
    seen.add(key);
    return true;
  });
}

function mapVideoInfo(data: YtDlpJson): VideoInfo {
  const isPlaylist = data._type === "playlist" || (data.entries && !data.id);
  const entries: PlaylistEntry[] | undefined = data.entries?.map(
    (e: YtDlpJson) => ({
      id: e.id || "",
      title: e.title || "Untitled",
      url: e.url || e.webpage_url || "",
      duration: e.duration,
      thumbnail: e.thumbnail || e.thumbnails?.[0]?.url,
    })
  );

  const subtitles: SubtitleTrack[] = [];
  if (data.subtitles) {
    for (const [lang, tracks] of Object.entries(data.subtitles)) {
      const track = (tracks as YtDlpJson[])?.[0];
      if (track) {
        subtitles.push({ lang, name: track.name, ext: track.ext || "vtt" });
      }
    }
  }
  if (data.automatic_captions) {
    for (const [lang] of Object.entries(data.automatic_captions)) {
      if (!subtitles.find((s) => s.lang === lang)) {
        subtitles.push({ lang, ext: "vtt", name: "auto" });
      }
    }
  }

  return {
    id: data.id || "",
    title: data.title || data.playlist_title || "Unknown",
    description: data.description,
    thumbnail:
      data.thumbnail ||
      data.thumbnails?.[data.thumbnails.length - 1]?.url ||
      "",
    duration: data.duration || 0,
    uploader: data.uploader || data.channel,
    viewCount: data.view_count,
    isLive: !!data.is_live,
    isPlaylist,
    playlistCount: data.playlist_count || entries?.length,
    entries,
    subtitles,
    webpageUrl: data.webpage_url || data.original_url || "",
  };
}

export interface DownloadOptions {
  url: string;
  outputTemplate: string;
  formatId?: string;
  audioOnly?: boolean;
  subtitleLang?: string;
  onProgress?: (percent: number, status: string) => void;
}

export async function downloadMedia(options: DownloadOptions): Promise<string> {
  const {
    url,
    outputTemplate,
    formatId,
    audioOnly,
    subtitleLang,
    onProgress,
  } = options;

  const args: Record<string, unknown> = {
    ...getBinaryOptions(),
    output: outputTemplate,
    progress: true,
    newline: true,
  };

  if (audioOnly) {
    args.format = "bestaudio/best";
    args.extractAudio = true;
    args.audioFormat = "best";
  } else {
    args.format =
      formatId ||
      "bestvideo*+bestaudio/bestvideo+bestaudio/best";
    args.mergeOutputFormat = "mp4";
    args.remuxVideo = "mp4";
  }

  if (subtitleLang) {
    args.writeSubs = true;
    args.subLangs = subtitleLang;
    args.convertSubs = "vtt";
  }

  logger.info("Starting yt-dlp download", { url, formatId, audioOnly });

  let subprocess: ReturnType<typeof ytdlpExec> | undefined;
  await execWithRetry(
    async () => {
      subprocess = ytdlpExec(
        url,
        args as Parameters<typeof ytdlpExec>[1]
      );

      subprocess.stdout?.on("data", (chunk: Buffer) => {
        const line = chunk.toString();
        const percentMatch = line.match(/(\d+(?:\.\d+)?)%/);
        if (percentMatch && onProgress) {
          onProgress(parseFloat(percentMatch[1]), "downloading");
        }
      });

      await subprocess;
      return true;
    },
    MAX_RETRIES,
    DOWNLOAD_TIMEOUT_MS,
    () => subprocess?.kill("SIGTERM")
  );

  return outputTemplate.replace("%(ext)s", audioOnly ? "m4a" : "mp4").replace(".%(ext)s", "");
}

export async function checkYtDlpAvailable(): Promise<boolean> {
  try {
    await ytdlp("--version", { ...getBinaryOptions() } as Record<string, unknown>);
    return true;
  } catch {
    return false;
  }
}
