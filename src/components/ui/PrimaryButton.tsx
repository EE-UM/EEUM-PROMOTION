import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { u } from "@/components/player/NowPlaying";

/**
 * 시안 버튼들. 크기는 화면의 --u(시안 1px) 기준이라 --u 를 정의한 화면 안에서만 쓴다.
 */

/** 19안 홈·3-4: LP 라벨 위 반투명 알약 버튼 (높이 50, 15px, ✳) */
export function PillLink({
  width,
  children,
  ...props
}: ComponentProps<typeof Link> & { width: number; children: ReactNode }) {
  return (
    <Link
      {...props}
      className="flex shrink-0 items-center justify-center rounded-full bg-black/32 font-semibold whitespace-nowrap text-cream/92 backdrop-blur-[6px] transition-transform duration-150 active:scale-95 motion-safe:animate-pill"
      style={{ width: u(width), height: u(50), gap: u(8), fontSize: u(15) }}
    >
      <Asterisk size={13} />
      {children}
    </Link>
  );
}

/** 3-4: 알약 아래 "노래로 답장하기 >" (라벨 위 진한 글자) */
export function ChevronLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className="flex items-center justify-center font-semibold text-campaign transition-transform duration-150 active:scale-95 motion-safe:animate-pill"
      style={{ width: u(180), height: u(36), gap: u(2), fontSize: u(14) }}
    >
      {children}
      <Chevron size={16} />
    </Link>
  );
}

const cream =
  "flex w-full items-center justify-center rounded-full bg-cream font-bold text-campaign transition-transform duration-150 active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100";

/** 2-2·2-3·2-4: 크림색 꽉 찬 버튼 (16px 700) */
export function CreamButton({
  height,
  children,
  className = "",
  style,
  ...props
}: ComponentProps<"button"> & { height: number }) {
  return (
    <button
      {...props}
      className={`${cream} ${className}`}
      style={{ height: u(height), gap: u(8), fontSize: u(16), ...style }}
    >
      {children}
    </button>
  );
}

/** 시안 알약 버튼의 별표 (✳) */
export function Asterisk({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className="shrink-0 overflow-visible stroke-current"
      style={{ width: u(size), height: u(size) }}
      fill="none"
      aria-hidden
    >
      <path
        d="M20 4L20 15M20 25L20 36M4 20L15 20M25 20L36 20M9 9L16 16M24 24L31 31M31 9L24 16M16 24L9 31"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Chevron({ size, dir = "right" }: { size: number; dir?: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="shrink-0 stroke-current"
      style={{ width: u(size), height: u(size) }}
      fill="none"
      strokeWidth={dir === "left" ? 2.2 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 6l6 6-6 6"} />
    </svg>
  );
}
