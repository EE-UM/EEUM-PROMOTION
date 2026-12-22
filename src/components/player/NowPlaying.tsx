import { campaignCopy } from "@/content/campaign";
import type { CampaignCard } from "@/lib/types";

const copy = campaignCopy.home;

/** 시안(19안 최종, 390 폭) 의 px 값을 화면 폭에 맞춰 늘이고 줄인다. --u 는 TurntableStage 에서 정의 */
export const u = (px: number) => `calc(${px} * var(--u))`;

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Apple Music 미리듣기 길이. 메타데이터를 읽기 전 표시용 (시안은 1:00 이지만 실제 미리듣기는 30초) */
const PREVIEW_SECONDS = 30;

type PlayerProps = {
  /** 아직 사연을 듣기 전이면 null → idleTitle / idleSubtitle */
  card: CampaignCard | null;
  idleTitle: string;
  idleSubtitle: string;
  /** false 면 이전·재생·다음 버튼을 숨긴다 (3-4 친구 랜딩) */
  showControls?: boolean;
  playing: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek: (time: number) => void;
};

/** 시안 상단: 제목·부제(각 1줄), 진행 바, 이전·재생·다음 */
export function NowPlaying({
  card,
  idleTitle,
  idleSubtitle,
  showControls = true,
  playing,
  currentTime,
  duration,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}: PlayerProps) {
  const total = duration || PREVIEW_SECONDS;
  const elapsed = card ? currentTime : 0;

  return (
    <div className="flex flex-col items-center text-center">
      <h1
        className="w-full truncate font-bold"
        style={{ fontSize: u(21), lineHeight: u(30), marginTop: u(12), maxWidth: u(330) }}
      >
        {card ? card.songName : idleTitle}
      </h1>
      <p
        className="w-full truncate text-cream/75"
        style={{ fontSize: u(14), lineHeight: u(20), minHeight: u(20), marginTop: u(4) }}
      >
        {card ? card.artistName : idleSubtitle}
      </p>

      <div className="w-full" style={{ marginTop: u(20) }}>
        <input
          type="range"
          min={0}
          max={total}
          step={0.1}
          value={elapsed}
          disabled={!card}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="재생 위치"
          className="block w-full cursor-pointer appearance-none rounded-full bg-cream/22 disabled:cursor-default [&::-moz-range-thumb]:size-0 [&::-webkit-slider-thumb]:size-0 [&::-webkit-slider-thumb]:appearance-none"
          style={{
            height: u(4),
            backgroundImage: `linear-gradient(var(--color-cream), var(--color-cream))`,
            backgroundSize: `${Math.min(1, elapsed / total) * 100}% 100%`,
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className="flex justify-between font-medium text-cream/70 tabular-nums"
          style={{ marginTop: u(8), fontSize: u(12), lineHeight: u(17) }}
        >
          <span>{formatTime(elapsed)}</span>
          <span>
            {copy.previewLabel} {formatTime(total)}
          </span>
        </div>
      </div>

      {showControls && (
        <div className="flex items-center justify-center" style={{ gap: u(40), marginTop: u(10) }}>
          <ControlButton label="이전 사연" onClick={onPrev}>
            <rect x="5" y="5" width="2.4" height="14" rx="1.2" />
            <path d="M19 6.3v11.4c0 .8-.9 1.3-1.6.8L9.6 13c-.6-.4-.6-1.3 0-1.7l7.8-5.6c.7-.5 1.6 0 1.6.8z" />
          </ControlButton>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={playing ? "일시정지" : "재생"}
            className="grid place-items-center rounded-full bg-cream text-campaign transition-transform duration-150 active:scale-95"
            style={{ width: u(60), height: u(60) }}
          >
            <svg
              viewBox="0 0 24 24"
              className="fill-current"
              style={{ width: u(28), height: u(28) }}
              aria-hidden
            >
              {playing ? (
                <>
                  <rect x="6" y="5" width="4" height="14" rx="1.2" />
                  <rect x="14" y="5" width="4" height="14" rx="1.2" />
                </>
              ) : (
                <path
                  d="M7 4.8v14.4c0 .8.9 1.3 1.6.8l11-7.2c.6-.4.6-1.2 0-1.6l-11-7.2C7.9 3.5 7 4 7 4.8z"
                  transform="translate(1.5 0)"
                />
              )}
            </svg>
          </button>
          <ControlButton label="다음 사연" onClick={onNext}>
            <rect x="16.6" y="5" width="2.4" height="14" rx="1.2" />
            <path d="M5 6.3v11.4c0 .8.9 1.3 1.6.8l7.8-5.5c.6-.4.6-1.3 0-1.7L6.6 5.7C5.9 5.2 5 5.6 5 6.3z" />
          </ControlButton>
        </div>
      )}
    </div>
  );
}

const noteFrame =
  "absolute rounded-[3px] bg-cream text-campaign -rotate-[1.6deg] shadow-[0_10px_22px_rgb(40_8_8/0.35),inset_0_1px_0_rgb(255_255_255/0.4)]";

type NoteProps = {
  card: CampaignCard | null;
  status: "idle" | "empty" | "error";
  /** 안내 쪽지 둘째 줄 (홈/친구 랜딩 문구가 다르다) */
  noteBody: string;
  /** 안내 쪽지를 누르면 바늘을 올린다 (시안) */
  onDrop: () => void;
};

/** 시안의 크림색 쪽지 (left 36, top 259, 폭 318, -1.6° 기울기) */
export function StoryNote({ card, status, noteBody, onDrop }: NoteProps) {
  const box = { left: u(36), top: u(259), width: u(318) };

  if (card) {
    return (
      <figure
        key={card.cardId}
        className={`${noteFrame} m-0 text-center motion-safe:animate-reveal`}
        style={{ ...box, padding: `${u(16)} ${u(18)}` }}
      >
        <figcaption className="font-semibold text-campaign/75" style={{ fontSize: u(13) }}>
          {copy.noteLabel}
        </figcaption>
        <blockquote
          className="font-semibold"
          style={{ marginTop: u(6), fontSize: u(16), lineHeight: u(24) }}
        >
          “{card.message}”
        </blockquote>
      </figure>
    );
  }

  const [title, body] =
    status === "empty"
      ? [copy.emptyTitle, copy.emptyBody]
      : status === "error"
        ? [copy.errorTitle, copy.errorBody]
        : [copy.noteTitle, noteBody];

  return (
    <button
      type="button"
      onClick={onDrop}
      disabled={status === "empty"}
      className={`${noteFrame} flex flex-col items-center transition-transform duration-150 active:scale-[0.98] disabled:active:scale-100`}
      style={{ ...box, padding: `${u(18)} ${u(18)} ${u(17)}`, gap: u(6) }}
    >
      <span
        className="flex items-center font-bold"
        style={{ gap: u(8), fontSize: u(16), lineHeight: u(23) }}
      >
        {status === "idle" && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-campaign"
            style={{ width: u(17), height: u(18) }}
            aria-hidden
          >
            <path d="M18 3v7c0 3-2 5-5 7l-3 2" />
            <rect x="5" y="17" width="7" height="4" rx="1" transform="rotate(-35 8.5 19)" />
          </svg>
        )}
        {title}
      </span>
      <span className="text-campaign/75" style={{ fontSize: u(14), lineHeight: u(20) }}>
        {body}
      </span>
    </button>
  );
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={label}
      className="grid place-items-center text-cream transition-transform duration-150 active:scale-95 disabled:opacity-40"
      style={{ width: u(48), height: u(48) }}
    >
      <svg
        viewBox="0 0 24 24"
        className="fill-current"
        style={{ width: u(26), height: u(26) }}
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}
