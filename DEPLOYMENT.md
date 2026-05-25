# QuickTube Deployment Guide

## Prerequisites

- Node.js 20+
- **yt-dlp** installed and on `PATH` (or set `YTDLP_PATH`)
- **FFmpeg** installed (bundled via `ffmpeg-static` if not on PATH)
- 2GB+ RAM recommended for video processing

## Local Development

```bash
cp .env.example .env.local
# Install yt-dlp: brew install yt-dlp  (macOS) or pip install yt-dlp
npm install
npm run dev
```

Open http://localhost:3000

## Docker (Recommended)

```bash
docker compose up -d --build
```

The image includes FFmpeg and yt-dlp. Access at http://localhost:3000

## VPS Deployment

### 1. Build on server

```bash
git clone <your-repo> quicktube && cd quicktube
cp .env.example .env
npm ci && npm run build
```

### 2. Install system dependencies

```bash
# Ubuntu/Debian
sudo apt update && sudo apt install -y ffmpeg python3-pip
sudo pip3 install yt-dlp
```

### 3. PM2 process manager

```bash
npm install -g pm2
mkdir -p logs
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 4. Nginx reverse proxy

Copy `nginx.conf.example`, update `server_name` and SSL paths, then:

```bash
sudo ln -s /etc/nginx/sites-available/quicktube /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### 5. HTTPS with Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Production Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | HTTP port |
| `TEMP_DIR` | `/tmp/quicktube` | Download temp directory |
| `RATE_LIMIT_MAX` | 30 | Requests per minute per IP |
| `MAX_FILE_SIZE_BYTES` | 2GB | Max output file size |
| `YTDLP_PATH` | PATH | yt-dlp binary location |
| `FFMPEG_PATH` | bundled | FFmpeg binary location |

## Health Check

```bash
curl http://localhost:3000/api/health
```

## Troubleshooting

- **yt-dlp not found**: Install globally and set `YTDLP_PATH`
- **Download timeouts**: Increase `YTDLP_TIMEOUT_MS`
- **Disk space**: Ensure `TEMP_DIR` has sufficient space; old files auto-clean hourly
- **Rate limited**: Adjust `RATE_LIMIT_MAX` for personal use

## Security Notes

- Deploy behind authentication (VPN, basic auth, Authelia) for internet exposure
- This app is intended for **personal/self-hosted use only**
- Respect YouTube Terms of Service and copyright laws
