import { NextResponse, type NextRequest } from "next/server";

import { searchSongs } from "@/lib/eeum-api";
import { rateLimit } from "@/lib/rate-limit";

/** Apple Music 검색 프록시 (EEUM-BE GET /apple-music/search). 미리듣기가 없는 곡은 뺀다 */
export async function GET(request: NextRequest) {
  const term = request.nextUrl.searchParams.get("term")?.trim() ?? "";
  if (term.length === 0 || term.length > 100) return NextResponse.json([]);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`search:${ip}`, { limit: 30, windowMs: 60_000 })) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  try {
    const songs = await searchSongs(term);
    return NextResponse.json(songs.filter((s) => s.previewMusicUrl));
  } catch (e) {
    console.error("[api/music/search] failed", e);
    return NextResponse.json({ error: "FAILED" }, { status: 502 });
  }
}
