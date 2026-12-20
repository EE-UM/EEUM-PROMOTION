import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const base =
  "flex h-14 w-full items-center justify-center gap-3 rounded-full border-2 border-cream bg-cta text-[19px] font-bold text-cream shadow-[0_8px_24px_rgb(0_0_0/0.35)] transition-transform active:scale-[0.98] disabled:opacity-60";

/** 시안(19안 최종) 홈: LP 라벨 위의 반투명 알약 버튼 (216×50, 15px) — 크기는 TurntableStage 의 --u 기준 */
const onLabel =
  "mx-auto flex w-[calc(216*var(--u))] h-[calc(50*var(--u))] gap-[calc(8*var(--u))] text-[calc(15*var(--u))] items-center justify-center rounded-full bg-black/32 font-semibold whitespace-nowrap text-cream/92 backdrop-blur-[6px] transition-transform duration-150 active:scale-95 motion-safe:animate-pill";

/** 시안 하단 CTA "✳ 내 올해의 LP 만들기" 스타일 */
export function PrimaryLink({
  children,
  icon = true,
  variant = "solid",
  ...props
}: ComponentProps<typeof Link> & {
  icon?: boolean;
  variant?: "solid" | "onLabel";
  children: ReactNode;
}) {
  return (
    <Link {...props} className={variant === "onLabel" ? onLabel : base}>
      {icon && (variant === "onLabel" ? <Asterisk /> : <Sparkle />)}
      {children}
    </Link>
  );
}

export function PrimaryButton({
  children,
  icon = true,
  ...props
}: ComponentProps<"button"> & { icon?: boolean }) {
  return (
    <button {...props} className={base}>
      {icon && <Sparkle />}
      {children}
    </button>
  );
}

/** 시안(19안 최종) 알약 버튼의 별표 */
function Asterisk() {
  return (
    <svg
      viewBox="0 0 40 40"
      className="size-[calc(13*var(--u))] overflow-visible stroke-current"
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

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 stroke-current" fill="none" aria-hidden>
      <path
        d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.2" className="fill-cta" strokeWidth="1.6" />
    </svg>
  );
}
