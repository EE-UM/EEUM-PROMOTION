/**
 * CSS 변수를 쓸 수 없는 곳(메타데이터 themeColor, next/og ImageResponse)용 색상.
 * 값은 globals.css @theme 의 토큰과 반드시 같게 유지한다.
 */
export const palette = {
  campaign: "#6e2522",
  campaignDeep: "#5a1d1b",
  cream: "#f4ead8",
  creamMuted: "#d4b8aa",
  creamShade: "#c9bba2",
  cta: "#8a2d2b",
  vinyl: "#191919",
  vinylGroove: "#2a2a2a",
} as const;
