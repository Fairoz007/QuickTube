"use client";

import { useCallback, useRef } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Header } from "@/components/Header";
import { UrlInput } from "@/components/UrlInput";
import { VideoPreview } from "@/components/VideoPreview";
import { FormatSelector } from "@/components/FormatSelector";
import { DownloadActions } from "@/components/DownloadActions";
import { DownloadProgress } from "@/components/DownloadProgress";
import { PlaylistView } from "@/components/PlaylistView";
import { HistorySection } from "@/components/HistorySection";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAppStore } from "@/lib/store";
import {
  validateUrl,
  fetchInfo,
  fetchFormatList,
  startDownload,
  getProgress,
  getDownloadUrl,
} from "@/lib/api";

export function QuickTubeApp() {
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const {
    url,
    setNormalizedUrl,
    setVideoInfo,
    setFormats,
    setLoading,
    setError,
    setDownloading,
    setDownloadProgress,
    setJobId,
    selectedPresetId,
    presets,
    mediaType,
    subtitleLang,
    normalizedUrl,
    addHistory,
    setUrl,
    videoInfo,
  } = useAppStore();

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const handleFetch = useCallback(async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error("Enter a YouTube URL");
      return;
    }

    setLoading(true);
    setError(null);
    stopPolling();

    try {
      const validation = await validateUrl(trimmed);
      if (!validation.valid) {
        toast.error(validation.message || "Invalid URL");
        setError(validation.message || "Invalid URL");
        return;
      }

      const fetchUrl =
        (validation as { normalizedUrl?: string }).normalizedUrl || trimmed;
      setNormalizedUrl(fetchUrl);

      const [info, formatData] = await Promise.all([
        fetchInfo(fetchUrl),
        fetchFormatList(fetchUrl),
      ]);

      setVideoInfo(info);
      setFormats(formatData.formats as never[], formatData.presets);
      toast.success(
        info.isPlaylist ? "Playlist loaded" : "Video info loaded"
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to fetch video. Is yt-dlp installed?";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [
    url,
    setLoading,
    setError,
    setNormalizedUrl,
    setVideoInfo,
    setFormats,
    stopPolling,
  ]);

  const handleDownload = useCallback(async () => {
    const fetchUrl = normalizedUrl || url.trim();
    if (!fetchUrl) return;

    const preset = presets.find((p) => p.id === selectedPresetId);
    const formatId = preset?.formatId;

    setDownloading(true);
    setDownloadProgress(0, "Starting...");
    setJobId(null);
    stopPolling();

    try {
      const { jobId } = await startDownload({
        url: fetchUrl,
        formatId,
        mediaType,
        subtitleLang: mediaType === "subtitle" ? subtitleLang : undefined,
      });

      setJobId(jobId);
      toast.loading("Download started...", { id: "dl" });

      pollRef.current = setInterval(async () => {
        try {
          const progress = await getProgress(jobId);
          setDownloadProgress(progress.progress, progress.message);

          if (progress.status === "completed") {
            stopPolling();
            setDownloading(false);
            toast.success("Ready! Starting file download...", { id: "dl" });

            const info = useAppStore.getState().videoInfo;
            if (info) {
              addHistory({
                url: fetchUrl,
                title: info.title,
                thumbnail: info.thumbnail,
                downloadedAt: Date.now(),
              });
            }

            const link = document.createElement("a");
            link.href = getDownloadUrl(jobId);
            link.download = progress.filename || "download";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setDownloadProgress(100, "Complete");
          } else if (progress.status === "failed") {
            stopPolling();
            setDownloading(false);
            toast.error(progress.error || "Download failed", { id: "dl" });
            setError(progress.error || "Download failed");
          }
        } catch {
          // keep polling
        }
      }, 2500);
    } catch (err) {
      setDownloading(false);
      const msg = err instanceof Error ? err.message : "Download failed";
      toast.error(msg, { id: "dl" });
      setError(msg);
    }
  }, [
    normalizedUrl,
    url,
    presets,
    selectedPresetId,
    mediaType,
    subtitleLang,
    setDownloading,
    setDownloadProgress,
    setJobId,
    stopPolling,
    addHistory,
    setError,
  ]);

  const handlePlaylistSelect = useCallback(
    (entryUrl: string) => {
      setUrl(entryUrl);
      toast("Loading selected video...");
      setTimeout(() => handleFetch(), 100);
    },
    [setUrl, handleFetch]
  );

  const handleHistorySelect = useCallback(
    (historyUrl: string) => {
      setUrl(historyUrl);
      setTimeout(() => handleFetch(), 100);
    },
    [setUrl, handleFetch]
  );

  return (
    <div className="min-h-screen">
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: "#1a1a1a",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.1)",
          },
        }}
      />
      <div className="mx-auto max-w-3xl px-4 pb-16">
        <Header />
        <ErrorBoundary>
          <main className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
              <UrlInput onFetch={handleFetch} />
            </section>

            <VideoPreview />
            <PlaylistView onSelectEntry={handlePlaylistSelect} />

            {videoInfo && (
              <>
                <FormatSelector />
                <DownloadProgress />
                <DownloadActions onDownload={handleDownload} />
              </>
            )}

            <HistorySection onSelect={handleHistorySelect} />
          </main>
        </ErrorBoundary>

        <footer className="mt-12 text-center text-xs text-white/30">
          For personal/self-hosted use only. Respect copyright and YouTube Terms
          of Service.
        </footer>
      </div>
    </div>
  );
}
