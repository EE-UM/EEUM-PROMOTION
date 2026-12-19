import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const base =
  "flex h-14 w-full items-center justify-center gap-3 rounded-full border-2 border-cream bg-cta text-[19px] font-bold text-cream shadow-[0_8px_24px_rgb(0_0_0/0.35)] transition-transform active:scale-[0.98] disabled:opacity-60";

/** 시안 하단 CTA "✳ 내 올해의 LP 만들기" 스타일 */
export function PrimaryLink({
  children,
  icon = true,
  ...props
}: ComponentProps<typeof Link> & { icon?: boolean; children: ReactNode }) {
  return (
    <Link {...props} className={base}>
      {icon && <Sparkle />}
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
