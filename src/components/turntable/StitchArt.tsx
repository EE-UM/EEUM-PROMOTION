import { LETTERING, SPARKLE_B } from "@/components/turntable/stitch";

/** 점묘 "Eeum" 레터링 (시안 viewBox 318.5×143.5 를 width×height 박스에 맞춘다) */
export function StitchLettering({ style }: { style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 318.5 143.5"
      className="pointer-events-none overflow-visible"
      style={style}
      aria-hidden
    >
      <path d={LETTERING.dot} className="fill-stitch" />
      <path d={LETTERING.top} className="fill-stitch-light" />
    </svg>
  );
}

/** 점묘 반짝이 (시안 A·B 는 같은 모양, viewBox 31.5) */
export function StitchSparkle({ style }: { style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 31.5 31.5"
      className="pointer-events-none overflow-visible"
      style={style}
      aria-hidden
    >
      <path d={SPARKLE_B.dot} className="fill-stitch" />
      <path d={SPARKLE_B.top} className="fill-stitch-light" />
    </svg>
  );
}
