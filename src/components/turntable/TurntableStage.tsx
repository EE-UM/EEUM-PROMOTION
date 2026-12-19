"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { NowPlaying, StoryNote } from "@/components/player/NowPlaying";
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
  /** true 면 사연을 한 번 들은 뒤(또는 카드가 없을 때)부터 footer 를 보여준다 — 시안(19안) 홈 */
  footerAfterPlay?: boolean;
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
export function TurntableStage({ card: fixedCard, footer, footerAfterPlay = false }: Props) {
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

  /**
   * 바늘 내리기. 홈에서 바늘로 올리면(fresh) 매번 새 랜덤 사연 — 시안: 바늘을 들었다 다시 올리면 다른 사연.
   * 재생 버튼으로 내리면 듣던 사연을 이어서 듣는다.
   */
  const dropNeedle = async ({ fresh }: { fresh: boolean }) => {
    setArmDown(true);
    setArmAngle(PLAY_ANGLE);

    if (current && (fixedCard || !fresh)) {
      playCard(current);
      return;
    }
    let card = queued;
    if (!card) {
      try {
        card = await fetchRandom(seen.current);
      } catch {
        if (!current) setStatus("error");
      }
    }
    if (!card) {
      // 더 들려줄 새 사연이 없으면 듣던 사연을 다시 튼다
      if (current) return playCard(current);
      setStatus((s) => (s === "error" ? s : "empty"));
      setArmDown(false);
      setArmAngle(REST_ANGLE);
      return;
    }
    setQueued(null);
    showCard(card, { remember: true });
    track({ name: current ? "random_next" : "needle_drop", params: { card_id: card.cardId } });
    void prefetch();
  };

  const liftNeedle = () => {
    audioRef.current?.pause();
    setArmDown(false);
    setArmAngle(REST_ANGLE);
  };

  const onArmRelease = (angle: number, moved: boolean) => {
    const shouldDrop = moved ? angle > (REST_ANGLE + PLAY_ANGLE) / 2 : !armDown;
    if (shouldDrop) void dropNeedle({ fresh: true });
    else liftNeedle();
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!armDown) return void dropNeedle({ fresh: !current });
    if (audio.paused) {
      if (current) playCard(current);
    } else audio.pause();
  };

  const next = () => {
    if (!current || !armDown) return void dropNeedle({ fresh: true });
    if (!queued) return void prefetch();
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
    setArmDown(true);
    setArmAngle(PLAY_ANGLE);
    showCard(last, { remember: false });
  };

  const showFooter = !footerAfterPlay || current !== null || status !== "idle";

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden">
      {/* 위쪽(플레이어 + 쪽지)은 바늘 전후 높이가 같다 → LP가 움직이지 않고 내용만 페이드로 바뀐다 */}
      <section className="relative z-10 px-6 pt-14 short:pt-6" aria-live="polite">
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
        <div className="mt-5 short:mt-3">
          <StoryNote card={current} status={status} />
        </div>
      </section>

      {/* 하단 LP: 최대 시안 비율(390:470)까지 커지고, 작은 화면에서는 줄어든다 */}
      <div className="relative mt-auto max-h-[calc(min(100vw,430px)*470/390)] min-h-[240px] w-full flex-1">
        <TurntableScene
          armAngle={armAngle}
          armDown={armDown}
          spinning={armDown && playing}
          armLabel={campaignCopy.home.needleLabel}
          onArmDrag={setArmAngle}
          onArmRelease={onArmRelease}
        />
      </div>

      {showFooter && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[430px] px-6 pb-[max(28px,env(safe-area-inset-bottom))] motion-safe:animate-fade-in">
          <div className="pointer-events-auto">{footer}</div>
        </div>
      )}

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
