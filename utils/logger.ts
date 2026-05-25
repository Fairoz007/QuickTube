const isDev = process.env.NODE_ENV !== "production";

export const logger = {
  info: (...args: unknown[]) => {
    if (isDev || process.env.LOG_LEVEL === "debug") {
      console.log("[QuickTube]", new Date().toISOString(), ...args);
    }
  },
  warn: (...args: unknown[]) => console.warn("[QuickTube]", ...args),
  error: (...args: unknown[]) => console.error("[QuickTube]", ...args),
};
