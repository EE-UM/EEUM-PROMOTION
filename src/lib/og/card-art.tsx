import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { LETTERING, SPARKLE_B } from "@/components/turntable/stitch";
import { campaignCopy } from "@/content/campaign";
import { palette } from "@/lib/palette";
import type { CampaignCard } from "@/lib/types";

/**
 * next/og(Satori)용 카드 이미지 — 시안 3-2 카카오톡 피드 이미지(250×250 콜라주)를 키워 그린다.
 * Satori 는 CSS 변수·conic/repeating 그라디언트를 못 써서 palette 상수와 SVG(배경·LP·레터링)를 쓴다.
 *  - square: 800×800 — 카카오톡 피드(1:1) · 링크 미리보기(og:image)
 *  - story:  1080×1920 — 인스타그램 스토리 (2-4 LP 완성 화면 구성)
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
      <stop offset="0.55" stop-color="${palette.campaignMid}"/>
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

/** 인스타 스토리 배경색 (3가지 중 고른다) — 모두 기존 토큰. red 는 LP 완성 화면과 같은 그라디언트 */
export const STORY_BGS = {
  red: palette.campaign,
  brown: palette.spindle,
  black: palette.vinyl,
} as const;
export type StoryBg = keyof typeof STORY_BGS;
export const isStoryBg = (v: string | null): v is StoryBg => v !== null && v in STORY_BGS;

/** 스토리 안에서 LP 완성 화면(390 기준)을 키우는 배율 — 인스타 위·아래 UI 영역을 피해 가운데에 */
const STORY_SCALE = 2.3;
/** 완성 화면에서 쓰는 세로 구간: 제목(top 96) ~ 레터링 아래(748) */
const STORY_TOP = 96;
const STORY_BOTTOM = 748;

/** 배경 + 반짝이 + 레터링 + LP (단위: 1080×1920 px) — LpDone 의 좌표를 그대로 옮긴다 */
function storyBackdropSvg(bg: StoryBg, ox: number, oy: number) {
  const k = STORY_SCALE;
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy + y * k;
  // LP: (25,243) 340 — 홈 4px 주기(3 진하게 + 1 밝게), 라벨 테 60~87, 라벨 120, 구멍 9
  const cx = X(195);
  const cy = Y(413);
  let grooves = "";
  for (let r = 170; r > 87; r -= 4) {
    grooves += `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="${palette.vinyl}"/><circle cx="${cx}" cy="${cy}" r="${(r - 1) * k}" fill="${palette.lpDeep}"/>`;
  }
  const sparkle = (x: number, y: number, size: number) => `<g transform="translate(${X(x)} ${Y(y)}) scale(${(size * k) / 31.5})">
    <path d="${SPARKLE_B.dot}" fill="${palette.stitch}"/><path d="${SPARKLE_B.top}" fill="${palette.stitchLight}"/></g>`;
  const background =
    bg === "red"
      ? `<radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(0 ${STORY_SIZE.height * 0.25}) scale(${STORY_SIZE.width * 1.4} ${STORY_SIZE.height})">
      <stop offset="0.25" stop-color="${palette.campaignLight}"/>
      <stop offset="0.7" stop-color="${palette.campaignMid}"/>
      <stop offset="1" stop-color="${palette.campaignDeep}"/>
    </radialGradient>`
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${STORY_SIZE.width}" height="${STORY_SIZE.height}" viewBox="0 0 ${STORY_SIZE.width} ${STORY_SIZE.height}">
  <defs>
    ${background}
    <radialGradient id="label" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="${palette.labelLight}"/>
      <stop offset="1" stop-color="${palette.labelDark}"/>
    </radialGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="${20 * k}" stdDeviation="${20 * k}" flood-color="${palette.shadowInk}" flood-opacity="0.45"/>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="${bg === "red" ? "url(#bg)" : STORY_BGS[bg]}"/>
  ${sparkle(30, 176, 28)}
  ${sparkle(334, 252, 22)}
  <g transform="translate(${X(30)} ${Y(594)}) scale(${(336 * k) / 318.5})">
    <path d="${LETTERING.dot}" fill="${palette.stitch}"/>
    <path d="${LETTERING.top}" fill="${palette.stitchLight}"/>
  </g>
  <g filter="url(#shadow)"><circle cx="${cx}" cy="${cy}" r="${170 * k}" fill="${palette.lpDeep}"/></g>
  ${grooves}
  <circle cx="${cx}" cy="${cy}" r="${87 * k}" fill="${palette.miniLp}"/>
  <circle cx="${cx}" cy="${cy}" r="${60 * k}" fill="url(#label)"/>
  <circle cx="${cx}" cy="${cy}" r="${4.5 * k}" fill="${palette.spindle}"/>
</svg>`;
}

/**
 * 1080×1920: 인스타 스토리 — 2-4 LP 완성 화면(제목·LP·앨범 아트·사연 쪽지)을 버튼 없이 그대로.
 * 웹은 Instagram 스티커 공유를 못 해서 화면째 배경 이미지로 들어간다.
 */
export function StoryArt({ card, bg = "red" }: { card: CampaignCard; bg?: StoryBg }) {
  const k = STORY_SCALE;
  const s = (px: number) => px * k;
  const ox = (STORY_SIZE.width - s(390)) / 2;
  const oy = (STORY_SIZE.height - s(STORY_BOTTOM - STORY_TOP)) / 2 - s(STORY_TOP);
  const X = (x: number) => ox + s(x);
  const Y = (y: number) => oy + s(y);
  const long = card.message.length > 50; // LpDone 과 같이 긴 한 줄은 글자를 줄이고 쪽지를 올린다
  const shadow = `0 ${s(12)}px ${s(24)}px rgba(20,4,4,0.45)`;
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        fontFamily: "Pretendard",
        color: palette.cream,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
      <img
        src={svgUri(storyBackdropSvg(bg, ox, oy))}
        width={STORY_SIZE.width}
        height={STORY_SIZE.height}
        alt=""
        style={{ position: "absolute", left: 0, top: 0 }}
      />

      {/* 제목: 알약(2026년의 나를 담은 노래) + 올해의 LP가 완성됐어요 */}
      <div
        style={{
          position: "absolute",
          left: X(24),
          top: Y(96),
          width: s(342),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: s(28),
            padding: `0 ${s(12)}px`,
            borderRadius: s(14),
            background: "rgba(244,234,216,0.12)",
            color: "rgba(244,234,216,0.9)",
            fontSize: s(12),
            fontWeight: 600,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
          <img src={svgUri(asteriskSvg)} width={s(13)} height={s(13)} alt="" style={{ marginRight: s(6) }} />
          {campaignCopy.done.saved}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: s(14),
            fontSize: s(24),
            lineHeight: `${s(33)}px`,
            fontWeight: 700,
          }}
        >
          {campaignCopy.done.heading}
        </div>
      </div>

      {/* 사연 쪽지 (LP 기준 93,260 → 화면 118,503 · 5°) */}
      <div
        style={{
          position: "absolute",
          left: X(25 + 93),
          top: Y(243 + (long ? 236 : 260)),
          width: s(286),
          padding: `${s(16)}px ${s(18)}px ${s(18)}px`,
          display: "flex",
          flexDirection: "column",
          background: palette.cream,
          color: palette.campaign,
          borderRadius: s(3),
          transform: "rotate(5deg)",
          boxShadow: shadow,
        }}
      >
        <div style={{ display: "flex", fontSize: s(12), fontWeight: 600, opacity: 0.62 }}>
          {campaignCopy.home.noteLabel}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: s(7),
            fontSize: s(long ? 13.5 : 15),
            lineHeight: `${s(long ? 20 : 23)}px`,
            fontWeight: 600,
            wordBreak: "keep-all",
          }}
        >
          “{card.message}”
        </div>
      </div>

      {/* 앨범 아트 폴라로이드 (6,209) 150 · -13° */}
      <div
        style={{
          position: "absolute",
          left: X(6),
          top: Y(209),
          width: s(150),
          height: s(150),
          padding: s(9),
          display: "flex",
          background: palette.polaroid,
          transform: "rotate(-13deg)",
          boxShadow: shadow,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori 는 img 만 지원 */}
        <img
          src={artworkAt(card.artworkUrl, 600)}
          width={s(132)}
          height={s(132)}
          alt=""
          style={{ objectFit: "cover" }}
        />
      </div>
    </div>
  );
}

/** PrimaryButton 의 Asterisk 와 같은 모양 (cream 90%) */
const asteriskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none"><path d="M20 4L20 15M20 25L20 36M4 20L15 20M25 20L36 20M9 9L16 16M24 24L31 31M31 9L24 16M16 24L9 31" stroke="${palette.cream}" stroke-opacity="0.9" stroke-width="4" stroke-linecap="round"/></svg>`;
