"use client";

import { Yellowtail } from "next/font/google";
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

// 시안(19안)의 점묘 "Eeum" 레터링용 스크립트 폰트. TODO: 디자이너 원본 SVG 를 받으면 교체
const script = Yellowtail({ weight: "400", subsets: ["latin"], display: "swap" });

/**
 * 시안(19안) 하단: 점묘 "Eeum" 레터링 + LP + 톤암. 390 폭 기준 좌표계(viewBox 0 0 390 470)로 그리고
 * 컨테이너 아래쪽에 맞춘다(xMidYMax meet).
 *  - LP: 중심 (195, 518), 반지름 367 — 화면 양옆·아래로 넘친다. 라벨 반지름 178
 *  - 톤암 축 (321, 54). REST_ANGLE(0°) 은 헤드가 과녁 오른쪽, PLAY_ANGLE 은 헤드가 과녁(DROP) 위
 */
export const REST_ANGLE = 0;
export const PLAY_ANGLE = 15.5;

const PIVOT = { x: 321, y: 54 };
const HEAD = { x: 283, y: 298 };
const DROP = { x: 223, y: 283 };
const LP = { x: 195, y: 518, r: 367, label: 178 };
const BASE_ANGLE = Math.atan2(HEAD.y - PIVOT.y, HEAD.x - PIVOT.x);
const GROOVES = Array.from({ length: 30 }, (_, i) => LP.r - 8 - i * 6);
const SPARKLES = [
  { x: 62, y: 22, s: 5 },
  { x: 46, y: 44, s: 7 },
  { x: 268, y: 28, s: 8 },
];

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
    return Math.min(PLAY_ANGLE + 3, Math.max(REST_ANGLE - 2, deg));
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

  const showTarget = !armDown && !dragging;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 390 470"
      preserveAspectRatio="xMidYMax meet"
      className="absolute inset-0 h-full w-full touch-none select-none"
    >
      <defs>
        <pattern id={`${id}-dots`} width="4.2" height="4.2" patternUnits="userSpaceOnUse">
          <circle cx="2.1" cy="2.1" r="1.45" className="fill-cream" />
        </pattern>
        <mask id={`${id}-lettering`}>
          <text
            x="195"
            y="150"
            textAnchor="middle"
            fontSize="150"
            fill="white"
            style={{ fontFamily: script.style.fontFamily }}
          >
            Eeum
          </text>
        </mask>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop
            offset="0.8"
            style={{ stopColor: "var(--color-campaign-deep)", stopOpacity: 0.9 }}
          />
          <stop offset="1" style={{ stopColor: "var(--color-campaign-deep)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--color-cream)", stopOpacity: 0 }} />
          <stop offset="0.45" style={{ stopColor: "var(--color-cream)", stopOpacity: 0.06 }} />
          <stop offset="0.55" style={{ stopColor: "var(--color-cream)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>

      {/* 점묘 "Eeum" 레터링과 반짝이 */}
      <g aria-hidden opacity="0.28">
        <rect width="390" height="200" fill={`url(#${id}-dots)`} mask={`url(#${id}-lettering)`} />
        {SPARKLES.map(({ x, y, s }) => (
          <path
            key={`${x}-${y}`}
            d={`M${x} ${y - s}V${y + s}M${x - s} ${y}H${x + s}`}
            className="stroke-cream"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* LP 뒤 그림자 */}
      <circle cx={LP.x} cy={LP.y + 8} r={LP.r + 30} fill={`url(#${id}-glow)`} />

      {/* LP */}
      <g
        className={spinning ? "animate-spin-record" : undefined}
        style={{ transformOrigin: `${LP.x}px ${LP.y}px`, transformBox: "view-box" }}
      >
        <circle cx={LP.x} cy={LP.y} r={LP.r} className="fill-vinyl" />
        {GROOVES.map((r) => (
          <circle
            key={r}
            cx={LP.x}
            cy={LP.y}
            r={r}
            fill="none"
            className="stroke-vinyl-groove"
            strokeWidth="0.7"
          />
        ))}
        <circle cx={LP.x} cy={LP.y} r={LP.r} fill={`url(#${id}-sheen)`} />
        <circle cx={LP.x} cy={LP.y} r={LP.label} className="fill-cream" />
      </g>

      {/* 바늘을 올릴 자리 — 바늘이 올라가 있을 때만 */}
      <g
        aria-hidden
        className="transition-opacity duration-300"
        style={{ opacity: showTarget ? 1 : 0 }}
      >
        <circle
          cx={DROP.x}
          cy={DROP.y}
          r="15"
          fill="none"
          className="stroke-cream"
          strokeWidth="1.6"
        />
        <circle cx={DROP.x} cy={DROP.y} r="5" className="fill-cream" />
      </g>

      {/* 톤암 — 드래그하거나 눌러서 과녁 위에 올린다 */}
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
          d="M321 54 C 352 130, 352 215, 283 298"
          fill="none"
          stroke="transparent"
          strokeWidth="44"
          strokeLinecap="round"
        />
        <path
          d="M321 54 C 352 130, 352 215, 296 286"
          fill="none"
          className="stroke-cream"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <g transform={`translate(${HEAD.x} ${HEAD.y}) rotate(38)`}>
          <rect x="-9.5" y="-16" width="19" height="32" rx="5" className="fill-cream" />
          <rect x="-4.5" y="-9" width="9" height="2" rx="1" className="fill-cream-shade" />
        </g>
        <circle cx={PIVOT.x} cy={PIVOT.y} r="22" className="fill-cream" />
        <circle cx={PIVOT.x} cy={PIVOT.y} r="15" className="fill-cream-shade/40" />
        <circle
          cx={PIVOT.x}
          cy={PIVOT.y}
          r="15"
          fill="none"
          className="stroke-cream-shade"
          strokeWidth="1.5"
        />
        <circle
          cx={PIVOT.x}
          cy={PIVOT.y}
          r="27"
          fill="none"
          className="arm-focus stroke-cream opacity-0"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
      </g>
    </svg>
  );
}
