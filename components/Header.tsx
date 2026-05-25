import { Play } from "lucide-react";

export function Header() {
  return (
    <header className="flex items-center justify-between py-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 shadow-lg shadow-red-600/30">
          <Play className="h-6 w-6 fill-white text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            QuickTube
          </h1>
          <p className="text-xs text-white/50">Self-hosted video downloader</p>
        </div>
      </div>
      <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50 sm:inline">
        Personal use only
      </span>
    </header>
  );
}
