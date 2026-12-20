"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { LETTERING, SPARKLE_B, SPARKLE_D } from "@/components/turntable/stitch";

/**
 * 시안(19안 최종, 390×844) 아래쪽 — 점묘 레터링, LP, 톤암, 바늘 자리 표시.
 * 좌표는 시안 HTML 의 값을 그대로 쓰고, viewBox 로 시안의 y 382~844 구간만 잘라 화면 아래에 붙인다.
 *
 *  - LP: 680px 원, 중심 (195, 864) — 라벨 r150, 테두리 링 r150~166, 홈 6px 간격
 *  - 톤암 축 (326, 426). 화면 회전각 = arm - 10°. REST 0, PLAY 16, 드래그 범위 -6~24
 */
export const REST_ANGLE = 0;
export const PLAY_ANGLE = 16;
/** 이 각도를 넘겨 놓으면 바늘이 LP 위에 올라간 것으로 본다 (시안: arm > 8) */
export const DROP_THRESHOLD = 8;

const VIEW = { y: 382, w: 390, h: 462 };
const PIVOT = { x: 326, y: 426 };
const ARM_OFFSET = -10;
/** 회전 0° 일 때 축에서 헤드 중심까지 */
const HEAD = { x: -77.6, y: 241.5 };
const LP = { x: 195, y: 864, r: 340, ring: 166, label: 150 };

/** 아래쪽 1px (TurntableStage 의 --ub) */
const ub = (px: number) => `calc(${px} * var(--ub))`;

/** PLAY 각도에서의 헤드 위치 = 바늘을 올릴 자리 */
const HINT = (() => {
  const t = ((PLAY_ANGLE + ARM_OFFSET) * Math.PI) / 180;
  const r = (n: number) => Math.round(n * 100) / 100;
  return {
    x: r(PIVOT.x + (HEAD.x * Math.cos(t) - HEAD.y * Math.sin(t))),
    y: r(PIVOT.y + (HEAD.x * Math.sin(t) + HEAD.y * Math.cos(t))),
  };
})();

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
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return armAngle;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const vx = p.x - PIVOT.x;
    const vy = p.y - PIVOT.y;
    const deg =
      (Math.atan2(HEAD.x * vy - HEAD.y * vx, HEAD.x * vx + HEAD.y * vy) * 180) / Math.PI -
      ARM_OFFSET;
    return Math.max(-6, Math.min(24, deg));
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

  const lifted = armAngle <= DROP_THRESHOLD;
  const showHint = !armDown && !dragging;

  const viewBox = `0 ${VIEW.y} ${VIEW.w} ${VIEW.h}`;

  return (
    <div className="absolute inset-0 touch-none select-none">
      {/* 맨 아래: 점묘 "Eeum" 레터링·반짝이 */}
      <svg
        viewBox={viewBox}
        className="absolute inset-0 block h-full w-full overflow-visible"
        aria-hidden
      >
        {/* 점묘 "Eeum" 레터링 (시안: left 33, top 419, 318.5×143.5 → 336 폭) */}
        <g aria-hidden transform="translate(33 420.3) scale(1.055)">
          <path d={LETTERING.dot} className="fill-stitch" />
          <path d={LETTERING.top} className="fill-stitch-light" />
        </g>
        {[
          { x: 33, y: 406, p: SPARKLE_B },
          { x: 255, y: 389, p: SPARKLE_B },
          { x: 50, y: 382, p: SPARKLE_D },
        ].map(({ x, y, p }) => (
          <g key={`${x}-${y}`} aria-hidden transform={`translate(${x} ${y}) scale(0.879)`}>
            <path d={p.dot} className="fill-stitch" />
            <path d={p.top} className="fill-stitch-light" />
          </g>
        ))}
      </svg>

      {/* 가운데: LP — 시안과 같은 CSS 그라디언트. 멈추면 그 각도에서 멈춘다 (animation-play-state) */}
      <div
        aria-hidden
        className="absolute aspect-square rounded-full"
        style={{
          left: `${((LP.x - LP.r) / VIEW.w) * 100}%`,
          top: `${((LP.y - LP.r - VIEW.y) / VIEW.h) * 100}%`,
          width: `${((LP.r * 2) / VIEW.w) * 100}%`,
          boxShadow: "0 calc(-10 * var(--ub)) calc(40 * var(--ub)) rgb(0 0 0 / 0.18)",
        }}
      >
        <div
          className="relative size-full animate-spin-record rounded-full"
          style={{
            animationPlayState: spinning ? "running" : "paused",
            background: `radial-gradient(circle, transparent 0 ${ub(LP.label)}, var(--color-lp-ring) ${ub(LP.label)} ${ub(LP.ring)}, transparent ${ub(LP.ring)}), repeating-radial-gradient(circle, var(--color-lp) 0 ${ub(5)}, var(--color-lp-groove) ${ub(5)} ${ub(6)})`,
          }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 300deg, rgb(255 255 255 / 0) 0deg, rgb(255 255 255 / 0.1) 30deg, rgb(255 255 255 / 0) 60deg, rgb(255 255 255 / 0) 180deg, rgb(255 255 255 / 0.07) 215deg, rgb(255 255 255 / 0) 250deg)",
            }}
          />
          <div
            className="absolute top-1/2 left-1/2 aspect-square -translate-1/2 rounded-full bg-cream"
            style={{ width: `${((LP.label * 2) / (LP.r * 2)) * 100}%` }}
          />
        </div>
      </div>

      {/* 맨 위: 바늘 자리 표시 + 톤암 */}
      <svg
        ref={svgRef}
        viewBox={viewBox}
        className="absolute inset-0 block h-full w-full overflow-visible"
      >
        <defs>
          <filter id={`${id}-lifted`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="18" stdDeviation="7" floodColor="black" floodOpacity="0.42" />
          </filter>
          <filter id={`${id}-down`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="3" stdDeviation="1.5" floodColor="black" floodOpacity="0.3" />
          </filter>
        </defs>
        {/* 바늘을 올릴 자리 — 퍼지는 링 + 점 */}
        {showHint && (
          <g aria-hidden>
            <circle
              cx={HINT.x}
              cy={HINT.y}
              r="23"
              fill="none"
              className="stroke-cream motion-safe:animate-hint-pulse"
              strokeWidth="2"
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />
            <circle cx={HINT.x} cy={HINT.y} r="6" className="fill-cream" />
          </g>
        )}

        {/* 톤암 */}
        <g transform={`translate(${PIVOT.x} ${PIVOT.y})`}>
          <g
            role="button"
            tabIndex={0}
            aria-label={armLabel}
            aria-pressed={armDown}
            filter={`url(#${id}-${lifted ? "lifted" : "down"})`}
            className="cursor-grab outline-none active:cursor-grabbing [&:focus-visible_.arm-focus]:opacity-100"
            style={{
              transformOrigin: "0px 0px",
              transform: `rotate(${(armAngle + ARM_OFFSET).toFixed(2)}deg)`,
              transition: dragging ? "none" : "transform .6s cubic-bezier(.3,.7,.3,1)",
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
          >
            {/* 터치 영역 */}
            <path
              d="M0 0 L1.05 37.9 C4.2 111.7, -10.5 179.2, -69.6 234"
              fill="none"
              stroke="transparent"
              strokeWidth="40"
              strokeLinecap="round"
            />
            <circle cx="-78" cy="242" r="28" fill="transparent" />
            <path
              d="M0 0 L1.05 37.9 C4.2 111.7, -10.5 179.2, -69.6 234"
              fill="none"
              className="stroke-arm"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M-1.05 6.3 L0 37.9 C2.1 109.6, -12.6 177.1, -70.6 230.8"
              fill="none"
              className="stroke-arm-light"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* 들면 헤드가 살짝 커진다 */}
            <g
              style={{
                transformOrigin: "-78px 242px",
                transform: `scale(${lifted ? 1.08 : 1})`,
                transition: "transform .3s ease",
              }}
            >
              <g transform="translate(-69.6 234) rotate(47)">
                <rect x="-12" y="-8" width="24" height="38" rx="6" className="fill-cream" />
                <rect x="-6" y="22" width="12" height="3" rx="1.5" className="fill-cream-shade" />
              </g>
            </g>
            <circle
              cx="0"
              cy="0"
              r="29"
              fill="none"
              className="arm-focus stroke-cream opacity-0"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>
          <circle cx="0" cy="0" r="23" className="pointer-events-none fill-pivot" />
          <circle cx="0" cy="0" r="15" className="pointer-events-none fill-cream" />
        </g>
      </svg>
    </div>
  );
}
