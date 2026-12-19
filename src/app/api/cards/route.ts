import { NextResponse, type NextRequest } from "next/server";

import { createCard, EeumApiError } from "@/lib/eeum-api";
import { rateLimit } from "@/lib/rate-limit";
import { MESSAGE_MAX_LENGTH } from "@/lib/types";

const isHttpsUrl = (v: unknown): v is string =>
  typeof v === "string" && v.length <= 512 && v.startsWith("https://");
const isText = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max;

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`create:${ip}`, { limit: 5, windowMs: 60_000 })) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (
    !body ||
    !isText(body.songName, 255) ||
    !isText(body.artistName, 255) ||
    !isText(body.albumName, 255) ||
    !isHttpsUrl(body.artworkUrl) ||
    !isHttpsUrl(body.previewMusicUrl) ||
    !isText(body.message, MESSAGE_MAX_LENGTH)
  ) {
    return NextResponse.json({ error: "INVALID" }, { status: 400 });
  }

  try {
    const card = await createCard({
      songName: body.songName,
      artistName: body.artistName,
      albumName: body.albumName,
      artworkUrl: body.artworkUrl,
      previewMusicUrl: body.previewMusicUrl,
      message: body.message.trim(),
    });
    return NextResponse.json({ cardId: card.cardId }, { status: 201 });
  } catch (e) {
    if (e instanceof EeumApiError && e.code === "FORBIDDEN_WORD") {
      return NextResponse.json({ error: "FORBIDDEN_WORD" }, { status: 400 });
    }
    console.error("[api/cards] create failed", e);
    return NextResponse.json({ error: "FAILED" }, { status: 502 });
  }
}
