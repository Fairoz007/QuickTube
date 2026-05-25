"use client";

import { Link2, Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

interface UrlInputProps {
  onFetch: () => void;
}

export function UrlInput({ onFetch }: UrlInputProps) {
  const { url, setUrl, isLoading } = useAppStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFetch();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Link2 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
        <Input
          type="url"
          placeholder="Paste YouTube URL here..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="pl-11"
          disabled={isLoading}
        />
      </div>
      <Button type="submit" size="lg" disabled={isLoading || !url.trim()}>
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Fetching...
          </>
        ) : (
          <>
            <Search className="h-4 w-4" />
            Fetch Video
          </>
        )}
      </Button>
    </form>
  );
}
