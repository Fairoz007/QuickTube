"use client";

import Image from "next/image";
import { Clock, Eye, User, ListVideo } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/lib/store";
import { formatDuration } from "@/lib/utils";

export function VideoPreview() {
  const { videoInfo } = useAppStore();
  if (!videoInfo) return null;

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardHeader>
        <CardTitle className="line-clamp-2 text-base sm:text-lg">
          {videoInfo.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col gap-4 sm:flex-row">
          {videoInfo.thumbnail && (
            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl sm:max-w-xs">
              <Image
                src={videoInfo.thumbnail}
                alt={videoInfo.title}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          )}
          <div className="flex flex-col gap-2 text-sm text-white/60">
            {videoInfo.uploader && (
              <span className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {videoInfo.uploader}
              </span>
            )}
            {videoInfo.duration > 0 && (
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {formatDuration(videoInfo.duration)}
              </span>
            )}
            {videoInfo.viewCount != null && (
              <span className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                {videoInfo.viewCount.toLocaleString()} views
              </span>
            )}
            {videoInfo.isPlaylist && (
              <span className="flex items-center gap-2 text-red-400">
                <ListVideo className="h-4 w-4" />
                Playlist · {videoInfo.playlistCount ?? videoInfo.entries?.length ?? 0} videos
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
