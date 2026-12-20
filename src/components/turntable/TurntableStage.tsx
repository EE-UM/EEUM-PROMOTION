"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { NowPlaying, StoryNote, u } from "@/components/player/NowPlaying";
import {
  DROP_THRESHOLD,
  PLAY_ANGLE,
  REST_ANGLE,
  TurntableScene,
} from "@/components/turntable/TurntableScene";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";
import type { CampaignCard } from "@/lib/types";

type Status = "idle" | "empty" | "error";

type Props = {
  /** 고정 카드(공유 링크). 없으면 홈 랜덤 모드 */
  card?: CampaignCard;
  /** 하단 CTA 영역 (홈: LP 만들기 버튼, 카드: 공유 버튼들) */
  footer: ReactNode;
  /** true 면 사연을 들은 뒤(또는 카드가 없을 때)부터 footer 를 보여준다 — 시안 홈 */
  footerAfterPlay?: boolean;
  /** true 면 footer 를 화면 아래가 아니라 LP 라벨 위(시안 알약 버튼 자리)에 둔다 */
  footerOnLabel?: boolean;
};

async function fetchRandom(exclude: string[]): Promise<CampaignCard | null> {
  const res = await fetch(`/api/cards/random?exclude=${exclude.join(",")}`, { cache: "no-store" });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`random ${res.status}`);
  return res.json();
}

/**
 * 시안(19안 최종, 390×844) 화면 크기 맞춤 — 화면 폭에 꽉 차게(390 → 1px, 최대 430) 그린다.
 *  --u    : 시안 1px. 기본은 폭 기준. 세로가 아주 짧을 때만(시안 724px 미만) 높이에 맞춰 줄인다.
 *  --ub   : 아래쪽(레터링·LP·톤암) 1px. --u 와 같다.
 *  --shift: 세로가 시안(844)보다 짧으면 캔버스를 위로 올려 LP·CTA 가 있는 아래쪽을 화면 바닥에 맞춘다.
 *           위쪽 제목·부제(시안 y 0~120)까지만 화면 밖으로 나가고, 진행 바·컨트롤부터는 항상 보인다.
 */
const SCALE: CSSProperties = {
  ["--u" as string]: "min(calc(min(100vw, 430px) / 390), calc(100dvh / 724))",
  ["--ub" as string]: "var(--u)",
  ["--shift" as string]: "max(calc(-120 * var(--u)), min(0px, calc(100dvh - 844 * var(--u))))",
  /** 아래쪽 영역(시안 y 382~844)의 top */
  ["--scene-top" as string]: "calc(382 * var(--u) + var(--shift))",
};

/**
 * 턴테이블 화면. 바늘을 LP에 올리면 사연(카드)을 보여주고 미리듣기를 자동 재생한다.
 *
 * iOS Safari 는 사용자 제스처 안에서 동기로 play() 해야 소리가 난다. 그래서 랜덤 카드는 미리 받아 두고(queued),
 * 바늘을 올리는 순간 src 를 바꿔 바로 재생한다.
 *
 * 동작(시안): 일시정지 상태에서 바늘을 올리면 이어 듣기, 바늘을 들었다 다시 올리면 새 사연,
 * 미리듣기가 끝나면 바늘이 제자리로 돌아간다.
 */
export function TurntableStage({
  card: fixedCard,
  footer,
  footerAfterPlay = false,
  footerOnLabel = false,
}: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState<CampaignCard | null>(fixedCard ?? null);
  const [queued, setQueued] = useState<CampaignCard | null>(null);
  const [history, setHistory] = useState<CampaignCard[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [armAngle, setArmAngle] = useState(fixedCard ? PLAY_ANGLE : REST_ANGLE);
  // 공유 카드는 바늘이 올라간(일시정지) 상태로 시작한다 — 자동재생은 브라우저가 막는다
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

  const putArmDown = () => {
    setArmDown(true);
    setArmAngle(PLAY_ANGLE);
  };

  const putArmUp = () => {
    setArmDown(false);
    setArmAngle(REST_ANGLE);
  };

  const playCard = (card: CampaignCard, { restart = false } = {}) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.src !== card.previewMusicUrl) {
      audio.src = card.previewMusicUrl;
      setTime({ current: 0, duration: 0 });
    } else if (restart) {
      audio.currentTime = 0;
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
    putArmDown();
    playCard(card, { restart: true });
  };

  /** 새 랜덤 사연 (공유 카드면 처음부터 다시) */
  const playNew = async () => {
    if (fixedCard) {
      const wasDown = armDown;
      putArmDown();
      return playCard(fixedCard, { restart: !wasDown });
    }
    putArmDown();
    let card = queued;
    if (!card) {
      try {
        card = await fetchRandom(seen.current);
      } catch {
        if (!current) setStatus("error");
      }
    }
    if (!card) {
      // 새로 들려줄 사연이 없으면 듣던 사연을 처음부터
      if (current) return playCard(current, { restart: true });
      setStatus((s) => (s === "error" ? s : "empty"));
      putArmUp();
      return;
    }
    setQueued(null);
    showCard(card, { remember: true });
    track({ name: current ? "random_next" : "needle_drop", params: { card_id: card.cardId } });
    void prefetch();
  };

  /** 시안 drop(): 바늘이 내려간 채 일시정지면 이어 듣기, 아니면 새 사연 */
  const drop = () => {
    if (armDown && current) {
      putArmDown();
      return playCard(current);
    }
    void playNew();
  };

  const lift = () => {
    audioRef.current?.pause();
    putArmUp();
  };

  const onArmRelease = (angle: number, moved: boolean) => {
    const toDown = moved ? angle > DROP_THRESHOLD : !armDown;
    if (!toDown) return lift();
    if (armDown && playing) return setArmAngle(PLAY_ANGLE); // 재생 중 살짝 끌었다 놓으면 제자리
    drop();
  };

  const togglePlay = () => {
    if (playing) audioRef.current?.pause();
    else drop();
  };

  const prev = () => {
    const last = history.at(-1);
    if (last && time.current < 3) {
      setHistory((h) => h.slice(0, -1));
      if (current) setQueued(current);
      showCard(last, { remember: false });
    } else if (current) {
      putArmDown();
      playCard(current, { restart: true });
    } else drop();
  };

  const showFooter = !footerAfterPlay || current !== null || status !== "idle";

  return (
    <main
      // 시안 캔버스(390×844)를 가운데에 둔다. 가로는 넘쳐도 보이게(LP가 화면 끝까지 둥글게 이어지도록), 세로만 자른다
      className="relative mx-auto h-dvh overflow-x-visible overflow-y-clip"
      style={{ ...SCALE, width: u(390) }}
    >
      {/* 세로가 짧아 캔버스가 위로 올라갈 때 잘린 글자 끝이 비치지 않게 화면 맨 위를 배경색으로 흐린다 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-30 bg-linear-to-b from-campaign to-transparent"
        style={{ height: u(16) }}
      />
      {/* 위쪽: 플레이어 + 쪽지. 쪽지는 시안처럼 절대 위치라 내용이 바뀌어도 다른 요소가 움직이지 않는다 */}
      <section
        className="relative z-10"
        style={{ padding: `${u(44)} ${u(24)} 0`, height: u(380), top: "var(--shift)" }}
        aria-live="polite"
      >
        <NowPlaying
          card={current}
          playing={playing}
          currentTime={time.current}
          duration={time.duration}
          onTogglePlay={togglePlay}
          onPrev={fixedCard ? undefined : prev}
          onNext={fixedCard ? undefined : () => void playNew()}
          onSeek={(t) => {
            if (audioRef.current) audioRef.current.currentTime = t;
          }}
        />
        <StoryNote card={current} status={status} onDrop={drop} />
      </section>

      {/* 아래쪽: 시안 y 382~844 구간. 화면이 시안보다 길면 LP가 아래로 더 보인다 */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          width: "calc(390 * var(--ub))",
          height: "calc(462 * var(--ub))",
          top: "var(--scene-top)",
        }}
      >
        <TurntableScene
          armAngle={armAngle}
          armDown={armDown}
          spinning={armDown && playing}
          armLabel={campaignCopy.home.needleLabel}
          onArmDrag={setArmAngle}
          onArmRelease={onArmRelease}
        />
      </div>

      {showFooter &&
        (footerOnLabel ? (
          // 시안: LP 라벨 위 (top 762, 중심 y 787)
          <div
            className="absolute left-1/2 z-20 -translate-1/2"
            style={{
              top: `calc(${u(787)} + var(--shift))`,
            }}
          >
            {footer}
          </div>
        ) : (
          // 공유 버튼 등 시안에 없는 하단 영역: 캔버스가 좁아져도 글자가 줄바꿈되지 않게 화면 폭(최대 430)을 쓴다
          <div
            className="pointer-events-none absolute bottom-0 left-1/2 z-20 w-[min(100vw,430px)] -translate-x-1/2"
            style={{
              padding: "0 24px",
              paddingBottom: `max(calc(32 * var(--ub)), env(safe-area-inset-bottom))`,
            }}
          >
            <div className="pointer-events-auto">{footer}</div>
          </div>
        ))}

      <audio
        ref={audioRef}
        src={fixedCard?.previewMusicUrl}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          putArmUp(); // 시안: 다 들으면 바늘이 제자리로
        }}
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
