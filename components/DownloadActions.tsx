"use client";

import { Download, Music, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

interface DownloadActionsProps {
  onDownload: () => void;
}

export function DownloadActions({ onDownload }: DownloadActionsProps) {
  const { videoInfo, isDownloading, mediaType } = useAppStore();
  if (!videoInfo) return null;

  const icons = {
    video: Download,
    audio: Music,
    subtitle: FileText,
  };
  const Icon = icons[mediaType];
  const labels = {
    video: "Download MP4",
    audio: "Download MP3",
    subtitle: "Download Subtitles",
  };

  return (
    <Button
      size="lg"
      className="w-full"
      onClick={onDownload}
      disabled={isDownloading}
    >
      <Icon className="h-5 w-5" />
      {isDownloading ? "Processing..." : labels[mediaType]}
    </Button>
  );
}
