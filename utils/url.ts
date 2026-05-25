const YOUTUBE_PATTERNS = [
  /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/i,
  /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=[\w-]+/i,
  /^(https?:\/\/)?(www\.)?youtu\.be\/[\w-]+/i,
  /^(https?:\/\/)?(www\.)?youtube\.com\/playlist\?list=[\w-]+/i,
  /^(https?:\/\/)?(www\.)?youtube\.com\/shorts\/[\w-]+/i,
];

export function isYouTubeUrl(url: string): boolean {
  const trimmed = url.trim();
  return YOUTUBE_PATTERNS.some((p) => p.test(trimmed));
}

export function isPlaylistUrl(url: string): boolean {
  return /[?&]list=[\w-]+/.test(url) && !/[?&]v=[\w-]+/.test(url.split("list=")[0] + " ");
}

export function extractVideoId(url: string): string | null {
  const trimmed = url.trim();
  const shortMatch = trimmed.match(/youtu\.be\/([\w-]+)/);
  if (shortMatch) return shortMatch[1];
  const watchMatch = trimmed.match(/[?&]v=([\w-]+)/);
  if (watchMatch) return watchMatch[1];
  const shortsMatch = trimmed.match(/shorts\/([\w-]+)/);
  if (shortsMatch) return shortsMatch[1];
  return null;
}

export function normalizeYouTubeUrl(url: string): string {
  return url.trim().replace(/\s+/g, "");
}

export function sanitizeUrl(url: string): string {
  const normalized = normalizeYouTubeUrl(url);
  try {
    const parsed = new URL(normalized.startsWith("http") ? normalized : `https://${normalized}`);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Invalid protocol");
    }
    const host = parsed.hostname.replace(/^www\./, "");
    if (!["youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"].includes(host)) {
      throw new Error("Invalid host");
    }
    return parsed.toString();
  } catch {
    throw new Error("Invalid URL format");
  }
}
