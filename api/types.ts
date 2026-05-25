export type MediaType = "video" | "audio" | "subtitle";

export interface VideoFormat {
  formatId: string;
  ext: string;
  resolution?: string;
  fps?: number;
  vcodec?: string;
  acodec?: string;
  filesize?: number;
  filesizeApprox?: number;
  formatNote?: string;
  qualityLabel?: string;
  hasVideo: boolean;
  hasAudio: boolean;
}

export interface SubtitleTrack {
  lang: string;
  name?: string;
  ext: string;
}

export interface PlaylistEntry {
  id: string;
  title: string;
  url: string;
  duration?: number;
  thumbnail?: string;
}

export interface VideoInfo {
  id: string;
  title: string;
  description?: string;
  thumbnail: string;
  duration: number;
  uploader?: string;
  viewCount?: number;
  isLive: boolean;
  isPlaylist: boolean;
  playlistCount?: number;
  entries?: PlaylistEntry[];
  subtitles: SubtitleTrack[];
  webpageUrl: string;
}

export interface ValidateResponse {
  valid: boolean;
  isPlaylist: boolean;
  videoId?: string;
  message?: string;
}

export interface DownloadRequest {
  url: string;
  formatId?: string;
  mediaType: MediaType;
  subtitleLang?: string;
  playlistIndex?: number;
}

export type JobStatus =
  | "queued"
  | "downloading"
  | "processing"
  | "completed"
  | "failed";

export interface DownloadJob {
  id: string;
  status: JobStatus;
  progress: number;
  message: string;
  filename?: string;
  filePath?: string;
  fileSize?: number;
  error?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ApiError {
  error: string;
  code?: string;
}
