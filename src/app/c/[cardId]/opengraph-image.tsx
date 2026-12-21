import { ImageResponse } from "next/og";

import { getCachedCard } from "@/lib/cards";
import { loadOgFonts, SQUARE_SIZE, SquareArt } from "@/lib/og/card-art";
import { palette } from "@/lib/palette";

export const alt = "올해의 LP";
/** 카카오톡 피드 템플릿(시안 3-2)이 1:1 이라 링크 미리보기도 같은 이미지를 쓴다 */
export const size = SQUARE_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const [card, fonts] = await Promise.all([getCachedCard(cardId), loadOgFonts()]);

  return new ImageResponse(
    card ? (
      <SquareArt card={card} />
    ) : (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: palette.campaign,
          color: palette.cream,
          fontSize: 64,
          fontFamily: "Pretendard",
          fontWeight: 700,
        }}
      >
        올해의 LP · 이음
      </div>
    ),
    { ...size, fonts },
  );
}
