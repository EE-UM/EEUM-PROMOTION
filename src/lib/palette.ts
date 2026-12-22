/**
 * CSS 변수를 쓸 수 없는 곳(메타데이터 themeColor, next/og ImageResponse)용 색상.
 * 값은 globals.css @theme 의 토큰과 반드시 같게 유지한다.
 */
export const palette = {
  campaign: "#651d1d",
  campaignLight: "#692222",
  campaignMid: "#5c1e1e",
  campaignDeep: "#551b1b",
  cream: "#f4ead8",
  creamMuted: "#d4b8aa",
  polaroid: "#f8f3ea",
  labelLight: "#fbf5ea",
  labelDark: "#efe5d2",
  spindle: "#3a2a24",
  lpDeep: "#0d0d0d",
  miniLp: "#111111",
  vinyl: "#191919",
  stitch: "#a72f38",
  stitchLight: "#d05054",
  /** 시안 그림자 rgba(20,4,4,…) */
  shadowInk: "#140404",
} as const;
