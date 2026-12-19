import { NextResponse, type NextRequest } from "next/server";

import { getRandomCard } from "@/lib/eeum-api";

/** 홈 LP 랜덤 사연. ?exclude=1,2,3 (이미 들은 카드). 카드가 없으면 204 */
export async function GET(request: NextRequest) {
  const exclude = (request.nextUrl.searchParams.get("exclude") ?? "")
    .split(",")
    .filter((id) => /^\d{1,19}$/.test(id))
    .slice(-50);

  try {
    const card = await getRandomCard(exclude);
    if (!card) return new NextResponse(null, { status: 204 });
    return NextResponse.json(card, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[api/cards/random] failed", e);
    return NextResponse.json({ error: "FAILED" }, { status: 502 });
  }
}
