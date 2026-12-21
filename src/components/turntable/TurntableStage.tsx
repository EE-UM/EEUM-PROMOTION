"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import Image from "next/image";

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
  /** 고정 카드(3-4 친구 랜딩). 없으면 홈 랜덤 모드 */
  card?: CampaignCard;
  /** LP 라벨 위 CTA (홈: 내 올해의 LP 만들기, 친구: 나도 남기기 + 노래로 답장하기). 사연을 들은 뒤 나타난다 */
  footer: ReactNode;
  /** CTA 의 시안 y (홈 762, 친구 738) */
  footerTop: number;
  /** footer 높이(시안 px). 아래가 잘려도 화면 안에 남게 올리는 데 쓴다 */
  footerHeight?: number;
};

/**
 * 화면별 시안 캔버스.
 *  origin: 시안 위쪽에서 잘라낼 높이. 시안 위 44 는 iOS 상태 표시줄 자리인데 실제 브라우저엔 주소창이 따로 있어
 *          32 만 잘라 제목 위 여백을 조금 남긴다. 3-4 는 가짜 주소창(96)까지 있어 80 을 자른다 → 제목이 같은 높이.
 *  height: 그릴 캔버스 높이 (844 - origin)
 *  trim:   세로가 짧을 때 아래(LP 라벨 끝)에서 잘라낼 수 있는 높이. 그만큼 덜 줄여 화면 폭을 더 채운다
 *  padTop: 플레이어 영역 위 여백 (시안 값)
 */
const LAYOUT = {
  home: { origin: 32, height: 812, trim: 60, padTop: 44 },
  friend: { origin: 80, height: 764, trim: 60, padTop: 92 },
} as const;

async function fetchRandom(exclude: string[]): Promise<CampaignCard | null> {
  const res = await fetch(`/api/cards/random?exclude=${exclude.join(",")}`, { cache: "no-store" });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`random ${res.status}`);
  return res.json();
}

/**
 * 시안(390 폭) 화면 크기 맞춤 — 화면 폭에 꽉 차게(390 → 1px, 최대 430) 그린다.
 *  --u   : 시안 1px. 폭 기준이되, 세로가 (height - trim) 보다 짧으면 높이에 맞춰 줄인다.
 *          → 제목부터 LP 윗부분까지는 항상 보이고, 아래 LP 라벨 끝만 최대 trim 만큼 잘린다.
 *  --ub  : 아래쪽(레터링·LP·톤암) 1px. --u 와 같다.
 *  --top : 시안 y → 화면 y 보정 (위에서 origin 만큼 올린다). 화면이 더 길면 아래로 LP 가 더 보인다.
 */
function scaleVars({ origin, height, trim }: (typeof LAYOUT)[keyof typeof LAYOUT]): CSSProperties {
  return {
    ["--u" as string]: `min(calc(min(100vw, 430px) / 390), calc(100dvh / ${height - trim}))`,
    ["--ub" as string]: "var(--u)",
    ["--top" as string]: `calc(-${origin} * var(--u))`,
    /** 아래쪽 영역(시안 y 382~844)의 top */
    ["--scene-top" as string]: "calc(382 * var(--u) + var(--top))",
  };
}

/** 시안 y(px) → 화면 top */
const designTop = (y: number) => `calc(${u(y)} + var(--top))`;

/**
 * 턴테이블 화면. 바늘을 LP에 올리면 사연(카드)을 보여주고 미리듣기를 자동 재생한다.
 *
 * iOS Safari 는 사용자 제스처 안에서 동기로 play() 해야 소리가 난다. 그래서 랜덤 카드는 미리 받아 두고(queued),
 * 바늘을 올리는 순간 src 를 바꿔 바로 재생한다.
 *
 * 동작(시안): 일시정지 상태에서 바늘을 올리면 이어 듣기, 바늘을 들었다 다시 올리면 새 사연,
 * 미리듣기가 끝나면 바늘이 제자리로 돌아간다.
 */
export function TurntableStage({ card: fixedCard, footer, footerTop, footerHeight = 50 }: Props) {
  const variant = fixedCard ? "friend" : "home";
  const layout = LAYOUT[variant];
  const text = fixedCard ? campaignCopy.friend : campaignCopy.home;
  const audioRef = useRef<HTMLAudioElement>(null);
  // 친구 랜딩도 시안처럼 바늘이 올라간 대기 상태로 시작한다 (자동재생은 브라우저가 막는다)
  const [current, setCurrent] = useState<CampaignCard | null>(null);
  const [queued, setQueued] = useState<CampaignCard | null>(null);
  const [history, setHistory] = useState<CampaignCard[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [armAngle, setArmAngle] = useState(REST_ANGLE);
  const [armDown, setArmDown] = useState(false);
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

  useEffect(() => {
    // 다른 화면으로 가면(뒤로 가기로 돌아올 때 상태가 남아 있어도) 재생을 멈추고 바늘을 든다
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      setArmDown(false);
      setArmAngle(REST_ANGLE);
    };
  }, []);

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

  /** 새 랜덤 사연 (친구 랜딩이면 친구의 노래를 처음부터) */
  const playNew = async () => {
    if (fixedCard) {
      showCard(fixedCard, { remember: false });
      track({ name: "needle_drop", params: { card_id: fixedCard.cardId } });
      return;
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

  // 시안: 사연을 들은 뒤 CTA 가 나타난다 (홈은 남겨진 LP 가 없을 때도 보여 첫 LP 를 만들게 한다)
  const showFooter = current !== null || (!fixedCard && status !== "idle");
  // 바늘을 들면(다 듣거나 직접 들어 올림) 처음 화면으로 — 다시 올리면 새 사연이 나온다
  const shown = armDown ? current : null;

  return (
    <main
      // 시안 캔버스를 가운데에 둔다. 가로는 넘쳐도 보이게(LP가 화면 끝까지 둥글게 이어지도록), 세로만 자른다
      className="relative mx-auto h-dvh overflow-x-visible overflow-y-clip"
      data-turntable
      style={{ ...scaleVars(layout), width: u(390) }}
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
        style={{ padding: `${u(layout.padTop)} ${u(24)} 0`, height: u(380), top: "var(--top)" }}
        aria-live="polite"
      >
        <NowPlaying
          card={shown}
          idleTitle={text.heading}
          idleSubtitle={text.subheading}
          showControls={!fixedCard}
          playing={playing}
          currentTime={shown ? time.current : 0}
          duration={shown ? time.duration : 0}
          onTogglePlay={togglePlay}
          onPrev={fixedCard ? undefined : prev}
          onNext={fixedCard ? undefined : () => void playNew()}
          onSeek={(t) => {
            if (audioRef.current) audioRef.current.currentTime = t;
          }}
        />
        <StoryNote card={shown} status={status} noteBody={text.noteBody} onDrop={drop} />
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
          armLabel={text.needleLabel}
          onArmDrag={setArmAngle}
          onArmRelease={onArmRelease}
        />
      </div>

      {/* 3-4: 친구의 앨범 아트 폴라로이드 (시안 left 42, top 459, 150, -16°) — 왼쪽에서 밀려 들어온다 */}
      {fixedCard && shown && (
        <div
          aria-hidden
          className="absolute z-20 bg-polaroid shadow-[0_12px_24px_rgb(20_4_4/0.45)] motion-safe:animate-in-left"
          style={{
            left: u(42),
            top: designTop(459),
            width: u(150),
            height: u(150),
            padding: u(9),
            rotate: "-16deg",
          }}
        >
          <Image
            src={shown.artworkUrl}
            alt=""
            width={132}
            height={132}
            className="size-full object-cover"
            unoptimized
          />
        </div>
      )}

      {showFooter && (
        // 시안: LP 라벨 위 (홈 top 762 / 친구 top 738)
        <div
          className="absolute left-1/2 z-20 flex -translate-x-1/2 flex-col items-center"
          style={{
            // 시안 위치. 아래가 잘리는 화면에서는 바닥에서 14 만큼 띄워 화면 안에 둔다
            top: `min(${designTop(footerTop)}, calc(100dvh - ${u(footerHeight + 14)}))`,
            gap: u(6),
          }}
        >
          {footer}
        </div>
      )}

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
