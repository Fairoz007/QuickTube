export function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 200) || "download";
}

export function sanitizeInput(input: string, maxLength = 2048): string {
  return input.trim().slice(0, maxLength);
}
