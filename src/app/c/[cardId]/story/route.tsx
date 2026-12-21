import { ImageResponse } from "next/og";

import { getCachedCard } from "@/lib/cards";
import { isStoryBg, loadBrandMark, loadOgFonts, STORY_SIZE, StoryArt } from "@/lib/og/card-art";

/** 인스타그램 스토리용 세로 이미지 (1080×1920). ?bg=red|brown|black — 스토리 시트가 받아 공유 시트로 넘긴다 */
export async function GET(request: Request, { params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const card = await getCachedCard(cardId);
  if (!card) return new Response(null, { status: 404 });

  const bg = new URL(request.url).searchParams.get("bg");
  const [fonts, mark] = await Promise.all([loadOgFonts(), loadBrandMark()]);
  return new ImageResponse(<StoryArt card={card} mark={mark} bg={isStoryBg(bg) ? bg : "red"} />, {
    ...STORY_SIZE,
    fonts,
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
