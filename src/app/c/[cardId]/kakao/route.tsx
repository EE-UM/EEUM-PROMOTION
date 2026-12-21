import { ImageResponse } from "next/og";

import { getCachedCard } from "@/lib/cards";
import { loadOgFonts, SQUARE_SIZE, SquareArt } from "@/lib/og/card-art";

/** 3-2 카카오톡 피드 이미지 (1:1, 800×800). 카카오 공유 sendDefault 의 imageUrl */
export async function GET(_request: Request, { params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const card = await getCachedCard(cardId);
  if (!card) return new Response(null, { status: 404 });

  return new ImageResponse(<SquareArt card={card} />, {
    ...SQUARE_SIZE,
    fonts: await loadOgFonts(),
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
