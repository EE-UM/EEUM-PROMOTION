"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

/**
 * 시안의 하단 LP + 톤암. 390 폭 기준 좌표계(viewBox 0 0 390 420)로 그리고 같은 비율의 컨테이너에 맞춘다.
 *  - LP: 중심 (195, 420), 반지름 360 — 화면 양옆으로 넘친다
 *  - 톤암 축: (360, 30). 0° 가 LP 위(재생), REST_ANGLE 이 LP 밖(정지)
 */
export const REST_ANGLE = -22;
export const PLAY_ANGLE = 0;

const PIVOT = { x: 360, y: 30 };
const HEAD = { x: 322, y: 262 };
const BASE_ANGLE = Math.atan2(HEAD.y - PIVOT.y, HEAD.x - PIVOT.x);
const GROOVES = Array.from({ length: 22 }, (_, i) => 350 - i * 8);

type Props = {
  armAngle: number;
  spinning: boolean;
  armLabel: string;
  armDown: boolean;
  onArmDrag: (angle: number) => void;
  onArmRelease: (angle: number, moved: boolean) => void;
};

export function TurntableScene({
  armAngle,
  spinning,
  armLabel,
  armDown,
  onArmDrag,
  onArmRelease,
}: Props) {
  const id = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ startX: number; startY: number; moved: boolean; angle: number } | null>(
    null,
  );

  const angleAt = (e: PointerEvent) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return armAngle;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const deg = ((Math.atan2(p.y - PIVOT.y, p.x - PIVOT.x) - BASE_ANGLE) * 180) / Math.PI;
    return Math.min(PLAY_ANGLE + 3, Math.max(REST_ANGLE, deg));
  };

  const onPointerDown = (e: PointerEvent<SVGGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startY: e.clientY, moved: false, angle: armAngle };
  };
  const onPointerMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
    if (!d.moved) setDragging(true);
    d.moved = true;
    d.angle = angleAt(e);
    onArmDrag(d.angle);
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (d) onArmRelease(d.angle, d.moved);
  };
  const onKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onArmRelease(armAngle, false);
    }
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 390 420"
      preserveAspectRatio="xMidYMax meet"
      className="absolute inset-0 h-full w-full touch-none select-none"
    >
      <defs>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--color-campaign-deep)", stopOpacity: 0.9 }} />
          <stop offset="1" style={{ stopColor: "var(--color-campaign-deep)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--color-cream)", stopOpacity: 0 }} />
          <stop offset="0.45" style={{ stopColor: "var(--color-cream)", stopOpacity: 0.07 }} />
          <stop offset="0.55" style={{ stopColor: "var(--color-cream)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>

      {/* LP 뒤 그림자 */}
      <circle cx="195" cy="430" r="400" fill={`url(#${id}-glow)`} />

      {/* LP */}
      <g
        className={spinning ? "animate-spin-record" : undefined}
        style={{ transformOrigin: "195px 420px", transformBox: "view-box" }}
      >
        <circle cx="195" cy="420" r="360" className="fill-vinyl" />
        {GROOVES.map((r) => (
          <circle
            key={r}
            cx="195"
            cy="420"
            r={r}
            fill="none"
            className="stroke-vinyl-groove"
            strokeWidth="0.8"
          />
        ))}
        <circle cx="195" cy="420" r="360" fill={`url(#${id}-sheen)`} />
        <circle cx="195" cy="420" r="170" className="fill-cream" />
        <circle
          cx="195"
          cy="420"
          r="150"
          fill="none"
          className="stroke-cream-shade"
          strokeWidth="1"
        />
      </g>

      {/* 톤암 — 드래그하거나 눌러서 LP 위에 올린다 */}
      <g
        role="button"
        tabIndex={0}
        aria-label={armLabel}
        aria-pressed={armDown}
        className="cursor-grab outline-none active:cursor-grabbing [&:focus-visible_.arm-focus]:opacity-100"
        style={{
          transform: `rotate(${armAngle}deg)`,
          transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`,
          transformBox: "view-box",
          transition: dragging ? "none" : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        {/* 터치 영역 확대용 투명 경로 */}
        <path
          d="M360 30 C 376 100, 384 170, 352 232 L 322 262"
          fill="none"
          stroke="transparent"
          strokeWidth="44"
          strokeLinecap="round"
        />
        <path
          d="M360 54 C 374 110, 380 172, 350 232 L 334 250"
          fill="none"
          className="stroke-cream"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g transform="translate(322 262) rotate(42)">
          <rect x="-11" y="-20" width="22" height="40" rx="4" className="fill-cream" />
          <rect x="-3" y="18" width="6" height="7" rx="1" className="fill-vinyl-groove" />
        </g>
        <circle cx="360" cy="30" r="25" className="fill-cream" />
        <circle
          cx="360"
          cy="30"
          r="17"
          fill="none"
          className="stroke-cream-shade"
          strokeWidth="2"
        />
        <circle cx="360" cy="30" r="6" className="fill-cream-shade" />
        <circle
          cx="360"
          cy="30"
          r="30"
          fill="none"
          className="arm-focus stroke-cream opacity-0"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
      </g>
    </svg>
  );
}
