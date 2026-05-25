import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { VideoInfo, VideoFormat } from "@/api/types";

export interface FormatPreset {
  id: string;
  label: string;
  formatId: string;
  type: "video" | "audio";
}

interface HistoryEntry {
  url: string;
  title: string;
  thumbnail: string;
  downloadedAt: number;
}

interface AppState {
  url: string;
  normalizedUrl: string | null;
  videoInfo: VideoInfo | null;
  formats: VideoFormat[];
  presets: FormatPreset[];
  selectedPresetId: string;
  selectedFormatId: string | null;
  mediaType: "video" | "audio" | "subtitle";
  subtitleLang: string;
  isLoading: boolean;
  isDownloading: boolean;
  downloadProgress: number;
  downloadMessage: string;
  jobId: string | null;
  error: string | null;
  history: HistoryEntry[];

  setUrl: (url: string) => void;
  setNormalizedUrl: (url: string | null) => void;
  setVideoInfo: (info: VideoInfo | null) => void;
  setFormats: (formats: VideoFormat[], presets: FormatPreset[]) => void;
  setSelectedPresetId: (id: string) => void;
  setSelectedFormatId: (id: string | null) => void;
  setMediaType: (type: "video" | "audio" | "subtitle") => void;
  setSubtitleLang: (lang: string) => void;
  setLoading: (loading: boolean) => void;
  setDownloading: (downloading: boolean) => void;
  setDownloadProgress: (progress: number, message?: string) => void;
  setJobId: (id: string | null) => void;
  setError: (error: string | null) => void;
  addHistory: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  reset: () => void;
}

const initialState = {
  url: "",
  normalizedUrl: null,
  videoInfo: null,
  formats: [],
  presets: [],
  selectedPresetId: "best-mp4",
  selectedFormatId: null,
  mediaType: "video" as const,
  subtitleLang: "en",
  isLoading: false,
  isDownloading: false,
  downloadProgress: 0,
  downloadMessage: "",
  jobId: null,
  error: null,
  history: [],
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,
      setUrl: (url) => set({ url }),
      setNormalizedUrl: (normalizedUrl) => set({ normalizedUrl }),
      setVideoInfo: (videoInfo) => set({ videoInfo }),
      setFormats: (formats, presets) => set({ formats, presets }),
      setSelectedPresetId: (selectedPresetId) => set({ selectedPresetId }),
      setSelectedFormatId: (selectedFormatId) => set({ selectedFormatId }),
      setMediaType: (mediaType) => set({ mediaType }),
      setSubtitleLang: (subtitleLang) => set({ subtitleLang }),
      setLoading: (isLoading) => set({ isLoading }),
      setDownloading: (isDownloading) => set({ isDownloading }),
      setDownloadProgress: (downloadProgress, downloadMessage) =>
        set((s) => ({
          downloadProgress,
          downloadMessage: downloadMessage ?? s.downloadMessage,
        })),
      setJobId: (jobId) => set({ jobId }),
      setError: (error) => set({ error }),
      addHistory: (entry) =>
        set((s) => ({
          history: [entry, ...s.history].slice(0, 20),
        })),
      clearHistory: () => set({ history: [] }),
      reset: () => set({ ...initialState, history: [] }),
    }),
    {
      name: "quicktube-storage",
      partialize: (state) => ({ history: state.history }),
    }
  )
);
