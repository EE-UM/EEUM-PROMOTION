import { campaignCopy } from "@/content/campaign";
import type { CampaignCard } from "@/lib/types";

const copy = campaignCopy.home;

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Apple Music 미리듣기 길이. 메타데이터를 읽기 전 표시용 */
const PREVIEW_SECONDS = 30;

type PlayerProps = {
  /** 아직 바늘을 올린 적 없으면 null → "오늘의 겨울 사연" */
  card: CampaignCard | null;
  playing: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek: (time: number) => void;
};

/**
 * 시안(19안) 상단 플레이어: 제목·부제, 진행 바, 재생 컨트롤.
 * 바늘 전후로 내용만 바뀌고 높이는 같다(제목·부제 각 1줄 고정) — LP가 움직이지 않게.
 */
export function NowPlaying({
  card,
  playing,
  currentTime,
  duration,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}: PlayerProps) {
  const total = duration || PREVIEW_SECONDS;
  const progress = card ? Math.min(1, currentTime / total) : 0;

  return (
    <div className="flex flex-col items-center text-center">
      <div key={card?.cardId ?? "intro"} className="w-full motion-safe:animate-fade-in">
        <h1 className="truncate text-[23px] leading-tight font-bold tracking-tight text-cream">
          {card ? card.songName : copy.heading}
        </h1>
        <p className="mt-1.5 truncate text-[15px] font-medium text-cream-muted">
          {card ? card.artistName : copy.subheading}
        </p>
      </div>

      <div className="mt-5 w-full short:mt-3">
        <input
          type="range"
          min={0}
          max={total}
          step={0.1}
          value={card ? currentTime : 0}
          disabled={!card}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="재생 위치"
          className="block h-[3px] w-full cursor-pointer appearance-none rounded-full bg-cream/25 disabled:cursor-default [&::-moz-range-thumb]:size-0 [&::-webkit-slider-thumb]:size-0 [&::-webkit-slider-thumb]:appearance-none"
          style={{
            backgroundImage: `linear-gradient(var(--color-cream), var(--color-cream))`,
            backgroundSize: `${progress * 100}% 100%`,
            backgroundRepeat: "no-repeat",
          }}
        />
        <div className="mt-2 flex justify-between text-[12px] font-medium text-cream-muted tabular-nums">
          <span>{formatTime(card ? currentTime : 0)}</span>
          <span>
            {copy.previewLabel} {formatTime(total)}
          </span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-14 short:mt-1">
        <ControlButton label="이전 사연" onClick={onPrev}>
          <path d="M6 5h2.5v14H6zM20 5v14L9.5 12z" />
        </ControlButton>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? "일시정지" : "재생"}
          className="grid size-[60px] place-items-center rounded-full bg-cream text-campaign transition-transform active:scale-95 short:size-[52px]"
        >
          <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden>
            {playing ? (
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            ) : (
              <path d="M8 5.5v13L18.5 12z" />
            )}
          </svg>
        </button>
        <ControlButton label="다음 사연" onClick={onNext}>
          <path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z" />
        </ControlButton>
      </div>
    </div>
  );
}

type NoteProps = {
  card: CampaignCard | null;
  status: "idle" | "empty" | "error";
};

/**
 * 시안의 크림색 쪽지. 바늘 전에는 안내, 바늘을 올리면 "from. 닉네임" + 한 줄.
 * 높이를 고정해(한 줄 최대 50자 = 3줄) 내용이 바뀌어도 레이아웃이 움직이지 않는다.
 */
export function StoryNote({ card, status }: NoteProps) {
  const [title, body] =
    status === "empty"
      ? [copy.emptyTitle, copy.emptyBody]
      : status === "error"
        ? [copy.errorTitle, copy.errorBody]
        : [copy.noteTitle, copy.noteBody];

  return (
    <div className="-rotate-[0.8deg] bg-cream px-5 shadow-[0_10px_24px_rgb(0_0_0/0.28)]">
      <div
        key={card?.cardId ?? status}
        className="flex h-[118px] flex-col items-center justify-center text-center motion-safe:animate-fade-in short:h-[104px]"
      >
        {card ? (
          <figure className="w-full">
            <figcaption className="text-[13px] font-medium text-campaign/60">
              {copy.from} {card.nickname || copy.anonymous}
            </figcaption>
            <blockquote className="mt-1.5 line-clamp-3 text-[15px] leading-normal font-bold break-keep text-campaign-deep min-[380px]:text-[16px] short:line-clamp-2">
              “{card.message}”
            </blockquote>
          </figure>
        ) : (
          <>
            <p className="flex items-center gap-1.5 text-[16px] font-bold text-campaign-deep">
              {status === "idle" && <NeedleIcon />}
              {title}
            </p>
            <p className="mt-1.5 text-[13px] font-medium text-campaign/70">{body}</p>
          </>
        )}
      </div>
    </div>
  );
}

function NeedleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px] stroke-current" fill="none" aria-hidden>
      <path d="M17 3c1 5-1 10-6 14" strokeWidth="1.8" strokeLinecap="round" />
      <rect
        x="6"
        y="15"
        width="5"
        height="7"
        rx="1.5"
        transform="rotate(35 8.5 18.5)"
        className="fill-current"
      />
    </svg>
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
      className="grid size-11 place-items-center text-cream transition-opacity active:opacity-60 disabled:opacity-40"
    >
      <svg viewBox="0 0 24 24" className="size-[22px] fill-current" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
