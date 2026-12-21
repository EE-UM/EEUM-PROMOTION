import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { LETTERING } from "@/components/turntable/stitch";
import { palette } from "@/lib/palette";
import type { CampaignCard } from "@/lib/types";

/**
 * next/og(Satori)용 카드 이미지 — 시안 3-2 카카오톡 피드 이미지(250×250 콜라주)를 키워 그린다.
 * Satori 는 CSS 변수·conic/repeating 그라디언트를 못 써서 palette 상수와 SVG(배경·LP·레터링)를 쓴다.
 *  - square: 800×800 — 카카오톡 피드(1:1) · 링크 미리보기(og:image)
 *  - story:  1080×1920 — 인스타그램 스토리
 */
export const SQUARE_SIZE = { width: 800, height: 800 };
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

/** 이음 로고 마크 (앱 아이콘에서 추출, 캠페인 색 · 투명 배경, 784×556) */
export async function loadBrandMark() {
  const png = await readFile(join(process.cwd(), "assets/brand/eeum-mark.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Apple 아트워크 URL 의 크기 부분(300x300bb)을 바꿔 고해상도로 받는다 */
const artworkAt = (url: string, px: number) => url.replace(/\/\d+x\d+bb\./, `/${px}x${px}bb.`);

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

/** 시안 250 박스의 배경 + 레터링 + LP (단위: 시안 px) */
function backdropSvg({ withBg }: { withBg: boolean }) {
  // LP: 시안 (32,30) 186 — 홈(2px 간격 3px), 라벨 테 33~48, 라벨 33
  let grooves = "";
  for (let r = 93; r > 48; r -= 3) {
    grooves += `<circle cx="125" cy="123" r="${r}" fill="${palette.vinyl}"/><circle cx="125" cy="123" r="${r - 1}" fill="${palette.lpDeep}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250" viewBox="0 0 250 250">
  <defs>
    <radialGradient id="bg" cx="0.3" cy="0.2" r="1" gradientTransform="translate(0.3 0.2) scale(1.2 0.8) translate(-0.3 -0.2)">
      <stop offset="0" stop-color="${palette.campaignLight}"/>
      <stop offset="0.55" stop-color="${palette.campaign}"/>
      <stop offset="1" stop-color="${palette.campaignDeep}"/>
    </radialGradient>
    <radialGradient id="label" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="${palette.labelLight}"/>
      <stop offset="1" stop-color="${palette.labelDark}"/>
    </radialGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="11" flood-color="${palette.shadowInk}" flood-opacity="0.45"/>
    </filter>
  </defs>
  ${withBg ? '<rect width="250" height="250" fill="url(#bg)"/>' : ""}
  <g opacity="0.45" transform="translate(8 150) scale(${234 / 318.5})">
    <path d="${LETTERING.dot}" fill="${palette.stitch}"/>
    <path d="${LETTERING.top}" fill="${palette.stitchLight}"/>
  </g>
  <g filter="url(#shadow)"><circle cx="125" cy="123" r="93" fill="${palette.lpDeep}"/></g>
  ${grooves}
  <circle cx="125" cy="123" r="48" fill="${palette.miniLp}"/>
  <circle cx="125" cy="123" r="33" fill="url(#label)"/>
  <circle cx="125" cy="123" r="3" fill="${palette.spindle}"/>
</svg>`;
}

/** 시안 3-2 콜라주 (250 기준 × scale). maxChars: 쪽지 글자 수 (넘으면 … ) */
export function CollageArt({
  card,
  scale,
  maxChars,
  withBg = true,
}: {
  card: CampaignCard;
  scale: number;
  maxChars: number;
  /** false 면 배경 없이 (스토리처럼 바깥에서 배경을 깔 때) */
  withBg?: boolean;
}) {
  const s = (px: number) => px * scale;
  const message =
    card.message.length > maxChars ? `${card.message.slice(0, maxChars).trimEnd()}…` : card.message;
  return (
    <div style={{ position: "relative", display: "flex", width: s(250), height: s(250) }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
      <img src={svgUri(backdropSvg({ withBg }))} width={s(250)} height={s(250)} alt="" />
      <div
        style={{
          position: "absolute",
          left: s(10),
          top: s(20),
          width: s(84),
          height: s(84),
          padding: s(5),
          display: "flex",
          background: palette.polaroid,
          transform: "rotate(-13deg)",
          boxShadow: `0 ${s(7)}px ${s(14)}px rgba(20,4,4,0.45)`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
        <img
          src={artworkAt(card.artworkUrl, Math.min(1000, Math.round(s(74) * 1.5)))}
          width={s(74)}
          height={s(74)}
          alt=""
          style={{ objectFit: "cover" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: s(96),
          top: s(150),
          width: s(138),
          padding: `${s(9)}px ${s(11)}px ${s(10)}px`,
          display: "flex",
          flexDirection: "column",
          background: palette.cream,
          color: palette.campaign,
          borderRadius: s(2),
          transform: "rotate(5deg)",
          boxShadow: `0 ${s(8)}px ${s(16)}px rgba(20,4,4,0.45)`,
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", fontSize: s(9), fontWeight: 600, opacity: 0.62 }}>
          2026년, 이 노래는
        </div>
        <div
          style={{
            display: "flex",
            marginTop: s(3),
            fontSize: s(11),
            fontWeight: 600,
            lineHeight: `${s(16)}px`,
            wordBreak: "keep-all",
          }}
        >
          “{message}”
        </div>
      </div>
    </div>
  );
}

/** 800×800: 카카오톡 피드 이미지 · og:image */
export function SquareArt({ card }: { card: CampaignCard }) {
  return (
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <CollageArt card={card} scale={800 / 250} maxChars={30} />
    </div>
  );
}

/** 인스타 스토리 배경색 (레퍼런스처럼 3가지 중 고른다) — 모두 기존 토큰 */
export const STORY_BGS = {
  red: palette.campaign,
  brown: palette.spindle,
  black: palette.vinyl,
} as const;
export type StoryBg = keyof typeof STORY_BGS;
export const isStoryBg = (v: string | null): v is StoryBg => v !== null && v in STORY_BGS;

/**
 * 1080×1920: 인스타 스토리 — 배경색 위에 크림색 카드(앨범 아트·한 줄·곡 정보) 한 장.
 * 웹은 Instagram 스티커 공유를 못 해서 카드가 배경 이미지째 들어간다.
 */
export function StoryArt({
  card,
  mark,
  bg = "red",
}: {
  card: CampaignCard;
  /** loadBrandMark() 결과 */
  mark: string;
  bg?: StoryBg;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: STORY_BGS[bg],
        fontFamily: "Pretendard",
      }}
    >
      <div
        style={{
          width: 840,
          display: "flex",
          flexDirection: "column",
          padding: 44,
          borderRadius: 28,
          background: palette.polaroid,
          color: palette.campaign,
          boxShadow: "0 30px 60px rgba(0,0,0,0.35)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
        <img
          src={artworkAt(card.artworkUrl, 1000)}
          width={752}
          height={752}
          alt=""
          style={{ borderRadius: 14, objectFit: "cover" }}
        />
        <div style={{ display: "flex", marginTop: 36, fontSize: 54, fontWeight: 700 }}>
          {card.songName}
        </div>
        <div style={{ display: "flex", marginTop: 4, fontSize: 36, fontWeight: 600, opacity: 0.7 }}>
          {card.artistName}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 28,
            paddingTop: 26,
            borderTop: `3px dashed ${palette.creamMuted}`,
          }}
        >
          <div style={{ display: "flex", fontSize: 28, fontWeight: 600, opacity: 0.62 }}>
            2026년, 이 노래는
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 10,
              fontSize: 38,
              fontWeight: 700,
              lineHeight: "54px",
              wordBreak: "keep-all",
            }}
          >
            “{card.message}”
          </div>
        </div>
        {/* 서비스 홍보: Spotify 카드처럼 하단에 로고 + 서비스명을 크게 */}
        <div style={{ display: "flex", alignItems: "center", marginTop: 40 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
          <img src={mark} width={79} height={56} alt="" />
          <div style={{ display: "flex", marginLeft: 18, fontSize: 56, fontWeight: 700 }}>이음</div>
          <div
            style={{
              display: "flex",
              marginLeft: "auto",
              fontSize: 26,
              fontWeight: 600,
              opacity: 0.7,
            }}
          >
            이야기에 음악으로 답하다
          </div>
        </div>
      </div>
    </div>
  );
}
