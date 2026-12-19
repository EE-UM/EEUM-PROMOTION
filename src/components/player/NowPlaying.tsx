import { campaignCopy } from "@/content/campaign";
import type { CampaignCard } from "@/lib/types";

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

type Props = {
  card: CampaignCard;
  playing: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek: (time: number) => void;
};

/** 시안 상단: 곡 제목·아티스트, 진행 바, 재생 컨트롤, "이 노래에 남긴 한 줄" */
export function NowPlaying({
  card,
  playing,
  currentTime,
  duration,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}: Props) {
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className="flex flex-col items-center text-center">
      <h1 className="line-clamp-2 text-[32px] leading-tight font-bold tracking-tight text-cream">
        {card.songName}
      </h1>
      <p className="mt-2 line-clamp-1 text-[17px] font-semibold text-cream-muted">
        {card.artistName}
      </p>

      <div className="mt-6 w-full">
        <input
          type="range"
          min={0}
          max={duration || 30}
          step={0.1}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="재생 위치"
          className="h-1 w-full cursor-pointer appearance-none rounded-full bg-cream/25 [&::-moz-range-thumb]:size-0 [&::-webkit-slider-thumb]:size-0 [&::-webkit-slider-thumb]:appearance-none"
          style={{
            backgroundImage: `linear-gradient(var(--color-cream), var(--color-cream))`,
            backgroundSize: `${progress * 100}% 100%`,
            backgroundRepeat: "no-repeat",
          }}
        />
        <div className="mt-2 flex justify-between text-[13px] font-medium text-cream-muted tabular-nums">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-12">
        <ControlButton label="이전 사연" onClick={onPrev} hidden={!onPrev}>
          <path d="M6 5h2.5v14H6zM20 5v14L9.5 12z" />
        </ControlButton>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? "일시정지" : "재생"}
          className="grid size-[68px] place-items-center rounded-full bg-cream text-campaign transition-transform active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden>
            {playing ? (
              <path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z" />
            ) : (
              <path d="M8 5.5v13L18.5 12z" />
            )}
          </svg>
        </button>
        <ControlButton label="다음 사연" onClick={onNext} hidden={!onNext}>
          <path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z" />
        </ControlButton>
      </div>

      <figure className="mt-7 w-full rounded-3xl border border-cream/20 bg-cream/[0.06] px-6 py-5">
        <figcaption className="text-[14px] font-semibold text-cream-muted">
          {campaignCopy.home.quoteLabel}
        </figcaption>
        <blockquote className="mt-2 text-[17px] leading-relaxed font-bold break-keep text-cream">
          “{card.message}”
        </blockquote>
      </figure>
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  hidden,
  children,
}: {
  label: string;
  onClick?: () => void;
  hidden: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid size-11 place-items-center text-cream transition-opacity active:opacity-60 ${hidden ? "invisible" : ""}`}
    >
      <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
