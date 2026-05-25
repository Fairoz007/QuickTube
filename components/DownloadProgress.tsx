"use client";

import { Download, Loader2, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store";

export function DownloadProgress() {
  const { isDownloading, downloadProgress, downloadMessage, jobId } =
    useAppStore();

  if (!isDownloading && !jobId) return null;

  const isComplete = downloadProgress >= 100;

  return (
    <Card className="border-red-500/20">
      <CardContent className="flex flex-col gap-4 pt-6">
        <div className="flex items-center gap-3">
          {isComplete ? (
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          ) : (
            <Loader2 className="h-5 w-5 animate-spin text-red-500" />
          )}
          <div className="flex-1">
            <p className="text-sm font-medium text-white">
              {isComplete ? "Download ready" : "Processing..."}
            </p>
            <p className="text-xs text-white/50">{downloadMessage}</p>
          </div>
          {isComplete && (
            <Download className="h-5 w-5 text-white/40" />
          )}
        </div>
        <Progress value={downloadProgress} />
        <p className="text-right text-xs text-white/40">
          {downloadProgress.toFixed(0)}%
        </p>
      </CardContent>
    </Card>
  );
}
