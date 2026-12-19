import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { palette } from "@/lib/palette";
import type { CampaignCard } from "@/lib/types";

/**
 * next/og(Satori)용 카드 이미지. Satori 는 CSS 변수를 못 쓰므로 palette 상수를 쓴다.
 *  - og:    1200×630 — 카카오톡·링크 미리보기
 *  - story: 1080×1920 — 인스타그램 스토리
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const STORY_SIZE = { width: 1080, height: 1920 };

export async function loadOgFonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [bold, semibold] = await Promise.all([
    readFile(join(dir, "Pretendard-Bold.otf")),
    readFile(join(dir, "Pretendard-SemiBold.otf")),
  ]);
  return [
    { name: "Pretendard", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Pretendard", data: semibold, weight: 600 as const, style: "normal" as const },
  ];
}

/** Apple 아트워크 URL 의 크기 부분(300x300bb)을 바꿔 고해상도로 받는다 */
const artworkAt = (url: string, px: number) => url.replace(/\/\d+x\d+bb\./, `/${px}x${px}bb.`);

function Record({ card, size }: { card: CampaignCard; size: number }) {
  const label = size * 0.42;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: `radial-gradient(circle, ${palette.vinylGroove} 0%, ${palette.vinyl} 30%, ${palette.vinylGroove} 31%, ${palette.vinyl} 45%, ${palette.vinylGroove} 46%, ${palette.vinyl} 70%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
      <img
        src={artworkAt(card.artworkUrl, Math.min(1200, Math.round(label * 2)))}
        width={label}
        height={label}
        alt=""
        style={{ borderRadius: label, border: `${size * 0.02}px solid ${palette.cream}` }}
      />
    </div>
  );
}

function Brand({ fontSize }: { fontSize: number }) {
  return (
    <div style={{ display: "flex", fontSize, fontWeight: 600, color: palette.creamMuted }}>
      올해의 LP · 이음
    </div>
  );
}

export function OgCardArt({ card }: { card: CampaignCard }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        background: palette.campaign,
        padding: "0 72px",
        gap: 64,
        fontFamily: "Pretendard",
      }}
    >
      <Record card={card} size={440} />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 20 }}>
        <Brand fontSize={26} />
        <div
          style={{
            display: "flex",
            fontSize: 56,
            fontWeight: 700,
            color: palette.cream,
            lineHeight: 1.15,
          }}
        >
          {card.songName}
        </div>
        <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: palette.creamMuted }}>
          {card.artistName}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 16,
            padding: "24px 28px",
            borderRadius: 28,
            border: `2px solid rgba(244,234,216,0.2)`,
            background: "rgba(244,234,216,0.06)",
            fontSize: 30,
            fontWeight: 700,
            color: palette.cream,
            lineHeight: 1.45,
          }}
        >
          “{card.message}”
        </div>
      </div>
    </div>
  );
}

export function StoryCardArt({ card }: { card: CampaignCard }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: palette.campaign,
        padding: "200px 96px 0",
        fontFamily: "Pretendard",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Brand fontSize={36} />
      <div
        style={{
          display: "flex",
          marginTop: 40,
          fontSize: 92,
          fontWeight: 700,
          color: palette.cream,
          textAlign: "center",
          lineHeight: 1.12,
        }}
      >
        {card.songName}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 20,
          fontSize: 46,
          fontWeight: 600,
          color: palette.creamMuted,
        }}
      >
        {card.artistName}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 72,
          padding: "44px 52px",
          borderRadius: 48,
          border: `3px solid rgba(244,234,216,0.2)`,
          background: "rgba(244,234,216,0.06)",
          fontSize: 48,
          fontWeight: 700,
          color: palette.cream,
          lineHeight: 1.5,
          textAlign: "center",
        }}
      >
        “{card.message}”
      </div>
      <div style={{ display: "flex", position: "absolute", bottom: -420 }}>
        <Record card={card} size={1100} />
      </div>
    </div>
  );
}
