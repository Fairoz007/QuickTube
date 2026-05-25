import fs from "fs/promises";
import path from "path";
import { getTempDir } from "@/services/download";

const MAX_AGE_MS = parseInt(process.env.TEMP_FILE_MAX_AGE_MS || "3600000", 10);

export async function ensureTempDir(): Promise<string> {
  const dir = getTempDir();
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export async function removeFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore missing files
  }
}

export async function removeDirectory(dirPath: string): Promise<void> {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

export async function cleanupOldTempFiles(): Promise<number> {
  const dir = getTempDir();
  let removed = 0;
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const now = Date.now();
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      try {
        const stat = await fs.stat(fullPath);
        if (now - stat.mtimeMs > MAX_AGE_MS) {
          if (entry.isDirectory()) {
            await fs.rm(fullPath, { recursive: true, force: true });
          } else {
            await fs.unlink(fullPath);
          }
          removed++;
        }
      } catch {
        // skip
      }
    }
  } catch {
    // temp dir may not exist yet
  }
  return removed;
}

if (typeof setInterval !== "undefined") {
  setInterval(() => {
    cleanupOldTempFiles().catch(console.error);
  }, 15 * 60_000);
}
