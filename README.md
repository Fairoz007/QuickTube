# QuickTube

A modern, self-hosted YouTube video downloader built with Next.js, yt-dlp, and FFmpeg. Designed for **personal use only** on your own server or machine.

![QuickTube](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker)

## Features

- Paste any YouTube URL (videos, shorts, playlists)
- Video preview with thumbnail, title, duration, and uploader
- Quality presets: Best MP4, 720p, 480p, Best Audio (MP3)
- MP4 video and MP3 audio downloads
- Subtitle download when available
- Playlist detection with per-video selection
- Real-time download progress
- Download history (local storage)
- Dark glassmorphism UI
- Rate limiting, input sanitization, temp file cleanup
- Docker & PM2 deployment ready

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 App Router, React 19, Tailwind CSS 4 |
| UI | shadcn-style Radix components, Lucide icons |
| State | Zustand |
| Backend | Next.js API Routes |
| Extraction | yt-dlp |
| Processing | FFmpeg (fluent-ffmpeg + ffmpeg-static) |
| Deploy | Docker, PM2, Nginx |

## Project Structure

```
QuickTube/
├── app/                 # Next.js pages & API routes
│   └── api/
│       ├── validate/    # URL validation
│       ├── info/        # Video metadata
│       ├── formats/     # Available formats
│       ├── download/    # Start & stream downloads
│       └── progress/    # Job progress polling
├── components/          # React UI components
├── lib/                 # Utils, API client, Zustand store
├── services/            # yt-dlp, FFmpeg, download jobs
├── api/                 # Shared types & response helpers
├── utils/               # URL, sanitize, rate limit, cleanup
├── Dockerfile
├── docker-compose.yml
└── DEPLOYMENT.md
```

## Quick Start

### Requirements

- Node.js 20+
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) on your PATH
- FFmpeg (optional — uses bundled `ffmpeg-static` by default)

### Install & Run

```bash
cd QuickTube
cp .env.example .env.local
npm install
npm run dev
```

Visit **http://localhost:3000**

### Docker

```bash
docker compose up -d --build
```

## Usage

1. Paste a YouTube URL
2. Click **Fetch Video**
3. Choose MP4, MP3, or Subtitles
4. Select quality preset
5. Click **Download** and wait for progress
6. File downloads automatically when ready

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/validate` | Validate YouTube URL |
| POST | `/api/info` | Fetch video/playlist metadata |
| POST | `/api/formats` | List available formats & presets |
| POST | `/api/download` | Start download job |
| GET | `/api/progress?jobId=` | Poll job progress |
| GET | `/api/download/[id]` | Stream completed file |
| GET | `/api/health` | Health & yt-dlp status |

## Environment Variables

See [.env.example](.env.example) for all options.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for VPS, Docker, Nginx, PM2, and HTTPS setup.

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run format       # Prettier format
```

## Legal Notice

This software is provided for **personal, self-hosted use only**. You are responsible for complying with YouTube's Terms of Service and applicable copyright laws. Do not use this tool to distribute copyrighted content without permission.

## License

MIT — use at your own risk.
