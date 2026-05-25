"use client";

import { History, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

interface HistorySectionProps {
  onSelect: (url: string) => void;
}

export function HistorySection({ onSelect }: HistorySectionProps) {
  const { history, clearHistory } = useAppStore();
  if (!history.length) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4" />
          Recent
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={clearHistory}>
          <Trash2 className="h-3 w-3" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        {history.map((entry, i) => (
          <button
            key={`${entry.url}-${i}`}
            type="button"
            onClick={() => onSelect(entry.url)}
            className="w-full rounded-lg bg-white/5 px-3 py-2 text-left text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <span className="line-clamp-1">{entry.title}</span>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
