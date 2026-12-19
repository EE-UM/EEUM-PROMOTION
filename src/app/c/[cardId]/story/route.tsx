import { ImageResponse } from "next/og";

import { getCachedCard } from "@/lib/cards";
import { loadOgFonts, STORY_SIZE, StoryCardArt } from "@/lib/og/card-art";

/** 인스타그램 스토리용 세로 이미지 (1080×1920). 카드 페이지의 "인스타 스토리에 공유" 가 내려받아 공유 시트로 넘긴다 */
export async function GET(_request: Request, { params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const card = await getCachedCard(cardId);
  if (!card) return new Response(null, { status: 404 });

  return new ImageResponse(<StoryCardArt card={card} />, {
    ...STORY_SIZE,
    fonts: await loadOgFonts(),
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
