/**
 * 환경 변수 한곳 모음. NEXT_PUBLIC_* 는 브라우저 번들에 들어간다.
 *
 * - EEUM_API_BASE_URL: 이음 백엔드 (앱과 같은 https://eeum.site). 서버에서만 호출한다.
 * - CAMPAIGN_API_MOCK=1: 백엔드 캠페인 API 배포 전, 카드 저장·랜덤을 메모리 목으로 대체 (개발 전용)
 * - NEXT_PUBLIC_SITE_URL: 프로모션 사이트 절대 주소 (OG, 카카오 공유 링크)
 * - NEXT_PUBLIC_EEUM_WEB_URL: 이음 공개 웹 (사연 쓰기 화면 /w/write)
 * - NEXT_PUBLIC_KAKAO_JS_KEY: 카카오 JavaScript 키 (공유). 카카오 디벨로퍼스에 사이트 도메인 등록 필요
 * - NEXT_PUBLIC_GA_ID: GA4 측정 ID (G-XXXX). 없으면 수집하지 않는다
 */
export const env = {
  apiBaseUrl: process.env.EEUM_API_BASE_URL ?? "https://eeum.site",
  campaignApiMock: process.env.CAMPAIGN_API_MOCK === "1",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  eeumWebUrl: process.env.NEXT_PUBLIC_EEUM_WEB_URL ?? "https://eeum.site",
  kakaoJsKey: process.env.NEXT_PUBLIC_KAKAO_JS_KEY ?? "",
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? "",
} as const;

export const absoluteUrl = (path: string) => new URL(path, env.siteUrl).toString();

/** 이음 웹 사연 쓰기 화면 — 카드의 곡과 한 줄로 채워진다 (EEUM-BE GET /w/write?card=) */
export const eeumWriteUrl = (cardId: string) =>
  `${env.eeumWebUrl.replace(/\/$/, "")}/w/write?card=${encodeURIComponent(cardId)}`;
