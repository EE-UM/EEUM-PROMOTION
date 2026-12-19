"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { NowPlaying } from "@/components/player/NowPlaying";
import { PLAY_ANGLE, REST_ANGLE, TurntableScene } from "@/components/turntable/TurntableScene";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";
import type { CampaignCard } from "@/lib/types";

type Status = "idle" | "empty" | "error";

type Props = {
  /** 고정 카드(공유 링크). 없으면 홈 랜덤 모드 */
  card?: CampaignCard;
  /** 하단 CTA 영역 (홈: LP 만들기 버튼, 카드: 공유 버튼들) */
  footer: ReactNode;
};

async function fetchRandom(exclude: string[]): Promise<CampaignCard | null> {
  const res = await fetch(`/api/cards/random?exclude=${exclude.join(",")}`, { cache: "no-store" });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`random ${res.status}`);
  return res.json();
}

/**
 * 턴테이블 화면. 바늘을 LP에 올리면 사연(카드)을 보여주고 미리듣기를 자동 재생한다.
 *
 * iOS Safari 는 사용자 제스처 안에서 동기로 play() 해야 소리가 난다. 그래서 랜덤 카드는 미리 받아 두고(queued),
 * 바늘을 올리는 순간 src 를 바꿔 바로 재생한다.
 */
export function TurntableStage({ card: fixedCard, footer }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState<CampaignCard | null>(fixedCard ?? null);
  const [queued, setQueued] = useState<CampaignCard | null>(null);
  const [history, setHistory] = useState<CampaignCard[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [armAngle, setArmAngle] = useState(fixedCard ? PLAY_ANGLE : REST_ANGLE);
  // 공유 카드는 바늘이 올라간 상태로 시작한다 (자동재생은 브라우저가 막으므로 재생 버튼으로 시작)
  const [armDown, setArmDown] = useState(Boolean(fixedCard));
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const seen = useRef<string[]>(fixedCard ? [fixedCard.cardId] : []);

  const prefetch = useCallback(async () => {
    if (fixedCard) return;
    try {
      const next = await fetchRandom(seen.current);
      setQueued(next);
      setStatus((s) => (next ? s : s === "idle" && seen.current.length === 0 ? "empty" : s));
    } catch {
      setQueued(null);
    }
  }, [fixedCard]);

  useEffect(() => {
    // 마운트 시 첫 카드를 미리 받아 둔다 (외부 데이터 동기화)

    void prefetch();
  }, [prefetch]);

  const playCard = (card: CampaignCard) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.src !== card.previewMusicUrl) {
      audio.src = card.previewMusicUrl;
      setTime({ current: 0, duration: 0 });
    }
    audio.play().catch(() => setPlaying(false));
  };

  const showCard = (card: CampaignCard, { remember }: { remember: boolean }) => {
    if (remember && current && current.cardId !== card.cardId) {
      setHistory((h) => [...h.slice(-20), current]);
    }
    if (!seen.current.includes(card.cardId))
      seen.current = [...seen.current.slice(-49), card.cardId];
    setCurrent(card);
    playCard(card);
  };

  const dropNeedle = async () => {
    setArmDown(true);
    setArmAngle(PLAY_ANGLE);

    if (current) {
      playCard(current);
      return;
    }
    // 랜덤 모드 첫 재생
    let card = queued;
    if (!card) {
      try {
        card = await fetchRandom(seen.current);
      } catch {
        setStatus("error");
      }
    }
    if (!card) {
      setStatus((s) => (s === "error" ? s : "empty"));
      setArmDown(false);
      setArmAngle(REST_ANGLE);
      return;
    }
    setQueued(null);
    showCard(card, { remember: false });
    track({ name: "needle_drop", params: { card_id: card.cardId } });
    void prefetch();
  };

  const liftNeedle = () => {
    audioRef.current?.pause();
    setArmDown(false);
    setArmAngle(REST_ANGLE);
  };

  const onArmRelease = (angle: number, moved: boolean) => {
    const shouldDrop = moved ? angle > (REST_ANGLE + PLAY_ANGLE) / 2 : !armDown;
    if (shouldDrop) void dropNeedle();
    else liftNeedle();
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!armDown) return void dropNeedle();
    if (audio.paused) {
      if (current) playCard(current);
    } else audio.pause();
  };

  const next = () => {
    if (!queued) return void prefetch();
    setArmDown(true);
    setArmAngle(PLAY_ANGLE);
    showCard(queued, { remember: true });
    track({ name: "random_next", params: { card_id: queued.cardId } });
    setQueued(null);
    void prefetch();
  };

  const prev = () => {
    const last = history.at(-1);
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    if (current) setQueued(current);
    showCard(last, { remember: false });
  };

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden">
      <section
        className="relative z-10 px-6 pt-14 [@media(max-height:700px)]:pt-8"
        aria-live="polite"
      >
        {current && armDown ? (
          <NowPlaying
            card={current}
            playing={playing}
            currentTime={time.current}
            duration={time.duration}
            onTogglePlay={togglePlay}
            onPrev={fixedCard || history.length === 0 ? undefined : prev}
            onNext={fixedCard ? undefined : next}
            onSeek={(t) => {
              if (audioRef.current) audioRef.current.currentTime = t;
            }}
          />
        ) : (
          <Intro status={status} />
        )}
      </section>

      {/* 하단 LP: 최대 시안 비율(390:420)까지 커지고, 작은 화면에서는 줄어든다. 남는 공간은 위쪽 auto 여백이 흡수 */}
      <div className="relative mt-auto max-h-[calc(min(100vw,430px)*420/390)] min-h-[220px] w-full flex-1">
        <TurntableScene
          armAngle={armAngle}
          armDown={armDown}
          spinning={armDown && playing}
          armLabel={campaignCopy.home.needleLabel}
          onArmDrag={setArmAngle}
          onArmRelease={onArmRelease}
        />
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[430px] px-6 pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto">{footer}</div>
      </div>

      <audio
        ref={audioRef}
        src={fixedCard?.previewMusicUrl}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          const duration = e.currentTarget.duration || 0; // updater 는 이벤트 이후 실행되어 currentTarget 이 null
          setTime((t) => ({ ...t, duration }));
        }}
        onTimeUpdate={(e) =>
          setTime({
            current: e.currentTarget.currentTime,
            duration: e.currentTarget.duration || 0,
          })
        }
      />
    </main>
  );
}

function Intro({ status }: { status: Status }) {
  const copy = campaignCopy.home;
  const message = status === "empty" ? copy.empty : status === "error" ? copy.error : copy.hint;
  return (
    <div className="flex flex-col items-center pt-10 text-center">
      <h1 className="text-[30px] leading-snug font-bold tracking-tight whitespace-pre-line text-cream">
        {copy.heading}
      </h1>
      <p className="mt-5 text-[16px] leading-relaxed font-medium whitespace-pre-line text-cream-muted">
        {message}
      </p>
      {status === "idle" && (
        <p className="mt-8 text-[13px] font-semibold text-cream-muted motion-safe:animate-pulse">
          {copy.dragHint}
        </p>
      )}
    </div>
  );
}
