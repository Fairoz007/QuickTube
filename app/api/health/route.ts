import { jsonSuccess } from "@/api/response";
import { checkYtDlpAvailable } from "@/services/ytdlp";

export async function GET() {
  const ytdlp = await checkYtDlpAvailable();
  return jsonSuccess({
    status: "ok",
    ytdlp,
    timestamp: new Date().toISOString(),
  });
}
