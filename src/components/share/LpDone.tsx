"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Script from "next/script";
import { useEffect, useState, type CSSProperties } from "react";

import { u } from "@/components/player/NowPlaying";
import { StorySheetBody } from "@/components/share/StorySheet";
import { KAKAO_SDK, useShare } from "@/components/share/useShare";
import { StitchLettering, StitchSparkle } from "@/components/turntable/StitchArt";
import { Asterisk, Chevron, CreamButton } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";
import { eeumWriteUrl, env } from "@/lib/env";
import type { CampaignCard } from "@/lib/types";

const copy = campaignCopy.done;

/**
 * 시안 2-4(LP 완성) 크기 맞춤: 폭 기준(390 → 1px, 최대 430), 세로가 760 보다 짧으면 높이에 맞춰 줄인다.
 * 위쪽(제목·LP)은 위에서, 버튼은 화면 아래에서 잰다 (시안: bottom 84 / 30).
 */
const SCALE: CSSProperties = {
  ["--u" as string]: "min(calc(min(100vw, 430px) / 390), calc(100dvh / 760))",
};

const shadow = "shadow-[0_12px_24px_rgb(20_4_4/0.45)]";

/** 2-4 LP 완성 + 3-1 공유 시트 */
export function LpDone({ card }: { card: CampaignCard }) {
  // ?share=story — 카카오톡 인앱에서 "Safari·Chrome에서 열기"로 넘어온 경우 스토리 시트를 바로 연다
  const searchParams = useSearchParams();
  const [sheet, setSheet] = useState<SheetMode | null>(
    searchParams.get("share") === "story" ? "story" : null,
  );
  const share = useShare(card);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const openSheet = () => {
    setSheet("share");
    track({ name: "share_sheet_open", params: { card_id: card.cardId } });
  };

  return (
    <>
      {env.kakaoJsKey && <Script src={KAKAO_SDK} strategy="lazyOnload" crossOrigin="anonymous" />}
      {/* 배경: 왼쪽 가장자리가 밝고 오른쪽·아래로 진해진다 (최종 목표 화면 실측에 맞춘 값, 시안은 120% 80% at 30% 20%) — 화면 전체 */}
      <div
        aria-hidden
        className="fixed inset-0 bg-[radial-gradient(140%_100%_at_0%_25%,var(--color-campaign-light)_25%,var(--color-campaign-mid)_70%,var(--color-campaign-deep)_100%)]"
      />
      <main
        className="relative mx-auto h-dvh overflow-x-visible overflow-y-clip"
        style={{ ...SCALE, width: u(390) }}
        inert={sheet !== null}
      >
        <Link
          href="/"
          aria-label={copy.close}
          className="absolute grid place-items-center text-cream"
          style={{ left: u(10), top: u(46), width: u(40), height: u(40) }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="stroke-current"
            strokeWidth="2.2"
            strokeLinecap="round"
            style={{ width: u(22), height: u(22) }}
            aria-hidden
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>

        <header className="absolute text-center" style={{ left: u(24), top: u(96), width: u(342) }}>
          <p
            className="inline-flex items-center rounded-full bg-cream/12 font-semibold text-cream/90"
            style={{ gap: u(6), height: u(28), padding: `0 ${u(12)}`, fontSize: u(12) }}
          >
            <Asterisk size={13} />
            {copy.saved}
          </p>
          <h1
            className="font-bold"
            style={{ fontSize: u(24), lineHeight: u(33), marginTop: u(14) }}
          >
            {copy.heading}
          </h1>
        </header>

        <StitchSparkle
          style={{ position: "absolute", left: u(30), top: u(176), width: u(28), height: u(28) }}
        />
        <StitchSparkle
          style={{ position: "absolute", left: u(334), top: u(252), width: u(22), height: u(22) }}
        />
        <StitchLettering
          style={{ position: "absolute", left: u(30), top: u(594), width: u(336), height: u(154) }}
        />

        {/* LP (340, 라벨 120) + 사연 쪽지 */}
        <div
          className="absolute z-2 rounded-full shadow-[0_20px_40px_rgb(20_4_4/0.45)]"
          style={{
            left: u(25),
            top: u(243),
            width: u(340),
            height: u(340),
            background: `radial-gradient(circle, transparent 0 ${u(60)}, var(--color-mini-lp) ${u(60)} ${u(87)}, transparent ${u(87)}), repeating-radial-gradient(circle, var(--color-lp-deep) 0 ${u(3)}, var(--color-vinyl) ${u(3)} ${u(4)})`,
          }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 300deg, rgb(255 255 255/0) 0deg, rgb(255 255 255/0.09) 30deg, rgb(255 255 255/0) 60deg, rgb(255 255 255/0) 180deg, rgb(255 255 255/0.06) 215deg, rgb(255 255 255/0) 250deg)",
            }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-[radial-gradient(circle_at_40%_35%,var(--color-label-light),var(--color-label-dark))]"
            style={{ width: u(120), height: u(120) }}
          >
            <div
              className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-spindle"
              style={{ width: u(9), height: u(9) }}
            />
          </div>
          <figure
            className={`absolute z-4 m-0 rounded-[3px] bg-cream text-campaign motion-safe:animate-in-right ${shadow}`}
            style={{
              left: u(93),
              top: u(card.message.length > 50 ? 236 : 260), // 긴 한 줄은 조금 올려 버튼과 띄운다
              width: u(250), // 시안: 내용 폭 214 + 좌우 여백 18×2 (content-box)
              padding: `${u(16)} ${u(18)} ${u(18)}`,
              rotate: "5deg",
            }}
          >
            <figcaption className="text-campaign/62" style={{ fontSize: u(12) }}>
              {campaignCopy.home.noteLabel}
            </figcaption>
            <blockquote
              className="font-semibold"
              // 50자를 넘는 긴 한 줄(최대 70자)은 글자를 줄여 4줄 안에 — 짧은 화면에서 아래 버튼에 가리지 않게
              style={
                card.message.length > 50
                  ? { fontSize: u(13.5), lineHeight: u(20), marginTop: u(7) }
                  : { fontSize: u(15), lineHeight: u(23), marginTop: u(7) }
              }
            >
              “{card.message}”
            </blockquote>
          </figure>
        </div>

        {/* 앨범 아트 폴라로이드 (150, -13°) */}
        <div
          className={`absolute z-4 bg-polaroid motion-safe:animate-in-left ${shadow}`}
          style={{
            left: u(6),
            top: u(209),
            width: u(150),
            height: u(150),
            padding: u(9),
            rotate: "-13deg",
          }}
        >
          <Image
            src={card.artworkUrl}
            alt={`${card.songName} — ${card.artistName}`}
            width={132}
            height={132}
            className="size-full object-cover"
            unoptimized
          />
        </div>

        <div
          className="absolute z-6"
          style={{
            left: u(24),
            right: u(24),
            bottom: `calc(${u(84)} + env(safe-area-inset-bottom))`,
          }}
        >
          <CreamButton
            type="button"
            height={54}
            onClick={openSheet}
            className="shadow-[0_10px_22px_rgb(20_4_4/0.35)]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="stroke-current"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ width: u(19), height: u(19) }}
              aria-hidden
            >
              <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
            </svg>
            {copy.share}
          </CreamButton>
        </div>
        <a
          href={eeumWriteUrl(card.cardId)}
          onClick={() => track({ name: "playlist_click", params: { card_id: card.cardId } })}
          className="absolute left-1/2 z-6 flex -translate-x-1/2 items-center justify-center font-medium text-cream/78"
          style={{
            bottom: `calc(${u(30)} + env(safe-area-inset-bottom))`,
            width: u(200),
            height: u(44),
            gap: u(2),
            fontSize: u(14),
          }}
        >
          {copy.elsewhere}
          <Chevron size={16} />
        </a>
      </main>

      {sheet && (
        <ShareSheet
          card={card}
          share={share}
          mode={sheet}
          onMode={setSheet}
          onClose={() => setSheet(null)}
        />
      )}

      <p
        role="status"
        className={`pointer-events-none fixed inset-x-0 top-6 z-50 mx-auto w-fit rounded-full bg-vinyl px-4 py-2 text-[14px] font-semibold text-cream transition-opacity ${share.toast ? "opacity-100" : "opacity-0"}`}
      >
        {share.toast}
      </p>
    </>
  );
}

type SheetMode = "share" | "story";

/** 3-1 공유 시트 (+ 인스타 스토리 단계) */
function ShareSheet({
  card,
  share,
  mode,
  onMode,
  onClose,
}: {
  card: CampaignCard;
  share: ReturnType<typeof useShare>;
  mode: SheetMode;
  onMode: (mode: SheetMode) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40" style={SCALE}>
      <button
        type="button"
        aria-label={copy.sheetClose}
        onClick={onClose}
        className="absolute inset-0 bg-[rgb(20_4_4/0.55)] motion-safe:animate-fade-in"
      />
      <section
        role="dialog"
        aria-modal
        aria-labelledby="share-title"
        className="absolute bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 rounded-t-[26px] bg-cream text-campaign shadow-[0_-10px_30px_rgb(0_0_0/0.25)] motion-safe:animate-sheet-up"
        style={{
          padding: `${u(12)} ${u(24)} calc(${u(40)} + env(safe-area-inset-bottom))`,
        }}
      >
        <div
          className="mx-auto rounded-full bg-campaign/20"
          style={{ width: u(40), height: u(4) }}
          aria-hidden
        />
        {mode === "story" ? (
          <StorySheetBody
            card={card}
            cardUrl={share.cardUrl}
            notify={share.notify}
            onBack={() => onMode("share")}
          />
        ) : (
          <>
            <h2
              id="share-title"
              className="font-bold"
              style={{ fontSize: u(19), marginTop: u(18) }}
            >
              {copy.sheetTitle}
            </h2>
            <p className="text-campaign/70" style={{ fontSize: u(14), marginTop: u(4) }}>
              {copy.sheetBody}
            </p>

            <div
              className="flex items-center rounded-[14px] bg-campaign/6"
              style={{ marginTop: u(18), gap: u(12), padding: u(12) }}
            >
              <MiniCollage card={card} />
              <div className="min-w-0">
                <p className="font-bold" style={{ fontSize: u(14) }}>
                  {copy.shareTitle}
                </p>
                <p
                  className="truncate text-campaign/70"
                  style={{ fontSize: u(12), marginTop: u(3) }}
                >
                  {card.songName} · “{card.message}”
                </p>
              </div>
            </div>

            <div className="flex justify-between" style={{ marginTop: u(22) }}>
              <ShareTarget
                label={copy.shareKakao}
                onClick={share.shareKakao}
                circle="bg-kakao"
                autoFocus
              >
                <svg viewBox="0 0 24 24" style={{ width: u(26), height: u(26) }} aria-hidden>
                  <path
                    className="fill-kakao-ink"
                    d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 6l-1 3.6c-.1.3.2.5.5.4l4.2-2.8c.4 0 .7.1 1.1.1 5 0 9-3.1 9-7S17 4 12 4z"
                  />
                </svg>
              </ShareTarget>
              <ShareTarget
                label={copy.shareStory}
                hint={copy.shareStoryHint}
                onClick={() => onMode("story")}
                circle="bg-campaign"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="stroke-cream"
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{ width: u(26), height: u(26) }}
                  aria-hidden
                >
                  <circle cx="12" cy="12" r="8" strokeDasharray="4 2.4" />
                  <path d="M12 9v6M9 12h6" />
                </svg>
              </ShareTarget>
              <ShareTarget
                label={copy.copyLink}
                onClick={() => void share.copyLink()}
                circle="bg-campaign/10"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="stroke-campaign"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ width: u(24), height: u(24) }}
                  aria-hidden
                >
                  <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
                  <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
                </svg>
              </ShareTarget>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function ShareTarget({
  label,
  hint,
  circle,
  onClick,
  autoFocus,
  children,
}: {
  label: string;
  hint?: string;
  circle: string;
  onClick: () => void;
  autoFocus?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      autoFocus={autoFocus}
      className="flex flex-col items-center transition-transform duration-150 active:scale-[0.97]"
      style={{ width: u(92) }}
    >
      <span
        className={`grid place-items-center rounded-full ${circle}`}
        style={{ width: u(60), height: u(60) }}
      >
        {children}
      </span>
      <span className="font-semibold" style={{ fontSize: u(13), marginTop: u(8) }}>
        {label}
      </span>
      {hint && (
        <span className="text-campaign/72" style={{ fontSize: u(11), marginTop: u(2) }}>
          {hint}
        </span>
      )}
    </button>
  );
}

/** 공유 시트 미리보기 썸네일 (64: LP + 폴라로이드) */
function MiniCollage({ card }: { card: CampaignCard }) {
  return (
    <div
      aria-hidden
      className="relative shrink-0 overflow-hidden rounded-[10px] bg-[radial-gradient(120%_80%_at_30%_20%,var(--color-campaign-light),var(--color-campaign-deep))]"
      style={{ width: u(64), height: u(64) }}
    >
      <div
        className="absolute rounded-full"
        style={{
          left: u(14),
          top: u(12),
          width: u(46),
          height: u(46),
          background: `radial-gradient(circle, var(--color-cream) 0 ${u(8)}, var(--color-mini-lp) ${u(8)} ${u(12)}, transparent ${u(12)}), repeating-radial-gradient(circle, var(--color-lp-deep) 0 ${u(1.5)}, var(--color-vinyl) ${u(1.5)} ${u(2.5)})`,
        }}
      />
      <div
        className="absolute bg-polaroid shadow-[0_2px_4px_rgb(0_0_0/0.35)]"
        style={{
          left: u(4),
          top: u(6),
          width: u(26),
          height: u(26),
          padding: u(2),
          rotate: "-13deg",
        }}
      >
        <Image
          src={card.artworkUrl}
          alt=""
          width={22}
          height={22}
          className="size-full object-cover"
          unoptimized
        />
      </div>
    </div>
  );
}
