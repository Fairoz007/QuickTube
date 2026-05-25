import axios from "axios";
import type { VideoInfo, ValidateResponse } from "@/api/types";
import type { FormatPreset } from "@/lib/store";

const client = axios.create({
  baseURL: "/api",
  timeout: 120000,
  headers: { "Content-Type": "application/json" },
});

export async function validateUrl(url: string) {
  const { data } = await client.post<ValidateResponse & { normalizedUrl?: string }>(
    "/validate",
    { url }
  );
  return data;
}

export async function fetchInfo(url: string) {
  const { data } = await client.post<VideoInfo>("/info", { url });
  return data;
}

export async function fetchFormatList(url: string) {
  const { data } = await client.post<{
    presets: FormatPreset[];
    formats: unknown[];
  }>("/formats", { url });
  return data;
}

export async function startDownload(payload: {
  url: string;
  formatId?: string;
  mediaType: "video" | "audio" | "subtitle";
  subtitleLang?: string;
}) {
  const { data } = await client.post<{ jobId: string; status: string }>(
    "/download",
    payload
  );
  return data;
}

export async function getProgress(jobId: string) {
  const { data } = await client.get<{
    status: string;
    progress: number;
    message: string;
    filename?: string;
    fileSize?: number;
    error?: string;
  }>("/progress", { params: { jobId } });
  return data;
}

export function getDownloadUrl(jobId: string): string {
  return `/api/download/${jobId}`;
}
