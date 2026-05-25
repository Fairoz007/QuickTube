"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { formatDuration } from "@/lib/utils";
import { Play } from "lucide-react";

interface PlaylistViewProps {
  onSelectEntry: (url: string) => void;
}

export function PlaylistView({ onSelectEntry }: PlaylistViewProps) {
  const { videoInfo } = useAppStore();
  if (!videoInfo?.isPlaylist || !videoInfo.entries?.length) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Playlist Videos</CardTitle>
      </CardHeader>
      <CardContent className="max-h-64 space-y-2 overflow-y-auto pt-0">
        {videoInfo.entries.map((entry, i) => (
          <div
            key={entry.id || i}
            className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm"
          >
            <span className="line-clamp-1 flex-1 text-white/80">
              {i + 1}. {entry.title}
            </span>
            {entry.duration != null && (
              <span className="shrink-0 text-white/40">
                {formatDuration(entry.duration)}
              </span>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onSelectEntry(entry.url)}
              disabled={!entry.url}
            >
              <Play className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
