import { NextResponse } from "next/server";
import type { ApiError } from "@/api/types";

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(error: string, status = 400, code?: string) {
  const body: ApiError = { error, code };
  return NextResponse.json(body, { status });
}

import { checkRateLimit, getClientIp } from "@/utils/rateLimit";

export function withRateLimit(
  request: Request,
  handler: () => Promise<NextResponse | Response>
): Promise<NextResponse | Response> {
  const ip = getClientIp(request);
  const { allowed, remaining, resetIn } = checkRateLimit(ip);
  if (!allowed) {
    return Promise.resolve(
      NextResponse.json(
        { error: "Rate limit exceeded. Try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(resetIn / 1000)),
            "X-RateLimit-Remaining": "0",
          },
        }
      )
    );
  }
  return handler().then((res) => {
    res.headers.set("X-RateLimit-Remaining", String(remaining));
    return res;
  });
}
