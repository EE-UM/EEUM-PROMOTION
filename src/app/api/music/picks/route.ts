import { NextResponse, type NextRequest } from "next/server";

import { PICK_LISTS, type PickListKey } from "@/content/picks";
import { getPickList } from "@/lib/picks";

/** 2-2 노래 선택 칩(추천·겨울·K-POP …)의 곡 목록 */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("list") ?? "";
  if (!PICK_LISTS.some((l) => l.key === key)) {
    return NextResponse.json({ error: "UNKNOWN_LIST" }, { status: 404 });
  }
  try {
    return NextResponse.json(await getPickList(key as PickListKey));
  } catch (e) {
    console.error("[api/music/picks] failed", e);
    return NextResponse.json({ error: "FAILED" }, { status: 502 });
  }
}
