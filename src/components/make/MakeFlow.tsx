"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";

import { u } from "@/components/player/NowPlaying";
import { Chevron, CreamButton } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";
import { visiblePickLists, type PickListKey } from "@/content/picks";
import { track } from "@/lib/analytics";
import { MESSAGE_MAX_LENGTH, type Song } from "@/lib/types";

const copy = campaignCopy.make;

/** 시안 2-2·2-3 크기 맞춤: 화면 폭 기준 (390 → 1px, 최대 430) */
const SCALE: CSSProperties = { ["--u" as string]: "calc(min(100vw, 430px) / 390)" };

/** 곡 목록의 작은 LP 라벨 색 (시안 순서) */
const LABELS = ["label-1", "label-2", "label-3", "label-4", "label-5", "label-6"] as const;

type ListState = { kind: "loading" } | { kind: "done"; songs: Song[] } | { kind: "error" };
/** 칩 목록(pick:키)·검색 결과(q:검색어) 캐시. 2단계에 갔다 돌아와도 남게 MakeFlow 에 둔다 */
type Results = Record<string, Song[]>;
export type InitialPicks = Partial<Record<PickListKey, Song[]>>;
type Picked = { song: Song; label: (typeof LABELS)[number] };

const songKey = (s: Song) => `${s.songName}|${s.artistName}|${s.previewMusicUrl}`;

/** 올해의 LP 만들기: 2-2 노래 선택 → 2-3 한 줄 작성 → POST /api/cards → 2-4 LP 완성 */
export function MakeFlow({ initialPicks }: { initialPicks: InitialPicks }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [picked, setPicked] = useState<Picked | null>(null);
  // 서버가 빌드 때 받아 둔 칩 목록으로 시작한다 → 칩을 눌러도 기다리지 않는다
  const [results, setResults] = useState<Results>(() =>
    Object.fromEntries(Object.entries(initialPicks).map(([k, v]) => [`pick:${k}`, v])),
  );

  const saveResult = useCallback(
    (key: string, songs: Song[]) => setResults((r) => ({ ...r, [key]: songs })),
    [],
  );

  useEffect(() => track({ name: "make_start" }), []);

  return (
    <main className="relative mx-auto min-h-dvh" style={{ ...SCALE, width: u(390) }}>
      {step === 1 ? (
        <PickStep
          results={results}
          onResult={saveResult}
          picked={picked}
          onPick={(p) => {
            setPicked(p);
            track({
              name: "song_select",
              params: { song: `${p.song.songName} - ${p.song.artistName}` },
            });
          }}
          onNext={() => picked && setStep(2)}
        />
      ) : (
        picked && <WriteStep picked={picked} onBack={() => setStep(1)} />
      )}
    </main>
  );
}

function Header({ step, onBack }: { step: 1 | 2; onBack?: () => void }) {
  const back = <Chevron size={24} dir="left" />;
  const backClass = "absolute grid place-items-center text-cream";
  const backStyle = { left: u(10), top: u(46), width: u(40), height: u(40) };
  return (
    <>
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label={copy.back}
          className={backClass}
          style={backStyle}
        >
          {back}
        </button>
      ) : (
        <Link href="/" aria-label={copy.back} className={backClass} style={backStyle}>
          {back}
        </Link>
      )}
      <p
        className="absolute text-center font-medium"
        style={{ left: u(60), right: u(60), top: u(54), fontSize: u(15), lineHeight: u(24) }}
      >
        {copy.title}
      </p>
      <p
        className="absolute text-cream/60 tabular-nums"
        style={{ right: u(20), top: u(55), fontSize: u(12) }}
        aria-label={`${step}단계 / 2단계`}
      >
        {step} / 2
      </p>
    </>
  );
}

/** 2-2 노래 선택 */
function PickStep({
  results,
  onResult,
  picked,
  onPick,
  onNext,
}: {
  results: Results;
  onResult: (key: string, songs: Song[]) => void;
  picked: Picked | null;
  onPick: (p: Picked) => void;
  onNext: () => void;
}) {
  const [term, setTerm] = useState("");
  // 검색은 엔터(검색 버튼)를 눌렀을 때만 — 타이핑마다 부르면 이음 검색 요청 수 제한(429)에 걸린다
  const [submitted, setSubmitted] = useState("");
  const [chip, setChip] = useState<PickListKey>(visiblePickLists[0].key);
  const [failed, setFailed] = useState<string | null>(null);
  const query = submitted;
  const key = query ? `q:${query}` : `pick:${chip}`;
  const cached = results[key];
  const list: ListState = cached
    ? { kind: "done", songs: cached }
    : failed === key
      ? { kind: "error" }
      : { kind: "loading" };

  // 캐시에 없을 때만 받아 온다 — 검색어가 있으면 검색, 없으면 칩 목록 (외부 API 동기화)
  useEffect(() => {
    if (cached) return;
    const ctrl = new AbortController();
    const url = query
      ? `/api/music/search?term=${encodeURIComponent(query)}`
      : `/api/music/picks?list=${chip}`;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) throw new Error(String(res.status));
        onResult(key, await res.json());
      } catch {
        if (!ctrl.signal.aborted) setFailed(key);
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [cached, key, query, chip, onResult]);

  return (
    <>
      <Header step={1} />
      <div style={{ padding: `${u(108)} ${u(24)} ${u(160)}` }}>
        <h1 className="font-bold" style={{ fontSize: u(22), lineHeight: u(31) }}>
          {copy.pickHeading}
        </h1>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(term.trim());
            // 모바일 키보드를 내려 결과가 보이게
            (document.activeElement as HTMLElement | null)?.blur();
          }}
          className="flex items-center rounded-[14px] border border-cream/16 bg-cream/10 text-cream/55 focus-within:border-cream/40"
          style={{ marginTop: u(18), height: u(50), gap: u(10), padding: `0 ${u(14)}` }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0 stroke-current"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ width: u(20), height: u(20) }}
            aria-hidden
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4 4" />
          </svg>
          <input
            type="search"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              // 다 지우면 칩 목록으로 돌아간다
              if (!e.target.value.trim()) setSubmitted("");
            }}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent text-cream placeholder:text-cream/55 focus:outline-none"
            style={{ fontSize: `max(16px, ${u(15)})` }}
          />
        </form>

        <div
          className="flex overflow-x-auto"
          style={{ gap: u(8), marginTop: u(16) }}
          role="tablist"
        >
          {visiblePickLists.map((l) => {
            const active = !query && chip === l.key;
            return (
              <button
                key={l.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTerm("");
                  setSubmitted("");
                  setChip(l.key);
                }}
                className={`flex shrink-0 items-center rounded-full font-semibold whitespace-nowrap ${active ? "bg-cream text-campaign" : "bg-cream/10 text-cream/85"}`}
                style={{ height: u(32), padding: `0 ${u(14)}`, fontSize: u(13) }}
              >
                {l.label}
              </button>
            );
          })}
        </div>

        <ul
          className="flex flex-col"
          style={{ gap: u(4), margin: `${u(20)} ${u(-12)} 0` }}
          aria-live="polite"
          aria-busy={list.kind === "loading"}
        >
          {list.kind === "loading" && <Notice>{copy.searching}</Notice>}
          {list.kind === "error" && <Notice>{copy.searchError}</Notice>}
          {list.kind === "done" && list.songs.length === 0 && <Notice>{copy.searchEmpty}</Notice>}
          {list.kind === "done" &&
            list.songs.map((s, i) => {
              const selected = picked !== null && songKey(picked.song) === songKey(s);
              const label = LABELS[i % LABELS.length];
              return (
                <li key={songKey(s)}>
                  <button
                    type="button"
                    onClick={() => onPick({ song: s, label })}
                    aria-pressed={selected}
                    className={`flex w-full items-center rounded-[14px] text-left ${selected ? "bg-cream/10" : ""}`}
                    style={{ gap: u(14), padding: `${u(11)} ${u(12)}` }}
                  >
                    <MiniLp size={46} label={label} />
                    <span className="min-w-0 flex-1">
                      <span
                        className="block truncate font-semibold"
                        style={{ fontSize: u(16), lineHeight: u(22) }}
                      >
                        {s.songName}
                      </span>
                      <span
                        className="block truncate text-cream/65"
                        style={{ fontSize: u(13), marginTop: u(2) }}
                      >
                        {s.artistName}
                      </span>
                    </span>
                    <Radio checked={selected} />
                  </button>
                </li>
              );
            })}
        </ul>
      </div>

      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 bg-[linear-gradient(rgb(110_37_34/0),var(--color-campaign)_45%)]"
        style={{ height: u(130) }}
      />
      <div
        className="fixed left-1/2 -translate-x-1/2"
        style={{
          width: u(342),
          bottom: `calc(${u(34)} + env(safe-area-inset-bottom))`,
        }}
      >
        <CreamButton type="button" height={54} disabled={!picked} onClick={onNext}>
          {copy.next}
        </CreamButton>
      </div>
    </>
  );
}

/** 2-3 한 줄 작성 */
function WriteStep({ picked, onBack }: { picked: Picked; onBack: () => void }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { song } = picked;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...song, message: message.trim() }),
      });
      const body = (await res.json().catch(() => ({}))) as { cardId?: string; error?: string };
      if (!res.ok || !body.cardId) {
        setError(body.error === "FORBIDDEN_WORD" ? copy.forbidden : copy.failed);
        setSubmitting(false);
        return;
      }
      track({ name: "card_created", params: { card_id: body.cardId } });
      router.push(`/c/${body.cardId}/done`);
    } catch {
      setError(copy.failed);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="relative" style={{ minHeight: u(560) }}>
      <Header step={2} onBack={onBack} />
      <div className="absolute" style={{ left: u(24), right: u(24), top: u(106) }}>
        <h1 className="font-bold" style={{ fontSize: u(22), lineHeight: u(31) }}>
          {copy.writeHeading}
        </h1>
        <div
          className="flex items-center rounded-[14px] bg-cream/10"
          style={{ marginTop: u(18), gap: u(12), padding: `${u(10)} ${u(12)} ${u(10)} ${u(10)}` }}
        >
          <MiniLp size={40} label={picked.label} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold" style={{ fontSize: u(15) }}>
              {song.songName}
            </p>
            <p className="truncate text-cream/65" style={{ fontSize: u(12), marginTop: u(1) }}>
              {song.artistName}
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="shrink-0 font-semibold text-cream/80"
            style={{ fontSize: u(13), padding: `${u(6)} ${u(4)}` }}
          >
            {copy.change}
          </button>
        </div>
      </div>

      <div
        className="absolute rounded-[3px] bg-cream text-campaign shadow-[0_10px_22px_rgb(40_8_8/0.35),inset_0_1px_0_rgb(255_255_255/0.4)]"
        style={{ left: u(24), top: u(238), width: u(342), padding: `${u(18)} ${u(20)}` }}
      >
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX_LENGTH))}
          placeholder={copy.messagePlaceholder}
          aria-label={copy.writeHeading}
          maxLength={MESSAGE_MAX_LENGTH}
          rows={3}
          autoFocus
          className="block w-full resize-none bg-transparent font-semibold caret-campaign placeholder:text-campaign/40 focus:outline-none"
          style={{
            fontSize: `max(16px, ${u(17)})`,
            lineHeight: u(27),
            marginTop: u(4),
            minHeight: u(81),
          }}
        />
        <p
          className="flex justify-end border-t border-dashed border-campaign/25 text-campaign/60 tabular-nums"
          style={{ marginTop: u(8), paddingTop: u(10), fontSize: u(12) }}
        >
          {message.length} / {MESSAGE_MAX_LENGTH}
        </p>
      </div>

      <p
        className="absolute flex items-center justify-center text-cream/60"
        style={{ left: u(24), right: u(24), top: u(420), gap: u(6), fontSize: u(12) }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="shrink-0 stroke-current"
          strokeWidth="2"
          style={{ width: u(14), height: u(14) }}
          aria-hidden
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8v.5" strokeLinecap="round" />
        </svg>
        {copy.notice}
      </p>
      <div className="absolute" style={{ left: u(24), right: u(24), top: u(450) }}>
        <CreamButton type="submit" height={50} disabled={!message.trim() || submitting}>
          {submitting ? copy.submitting : copy.submit}
        </CreamButton>
        {error && (
          <p
            role="alert"
            className="text-center font-semibold"
            style={{ marginTop: u(12), fontSize: u(14) }}
          >
            {error}
          </p>
        )}
      </div>
    </form>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <li className="text-center text-cream/65" style={{ padding: `${u(24)} 0`, fontSize: u(14) }}>
      {children}
    </li>
  );
}

/** 시안의 작은 LP (라벨 색 + 홈 + 가운데 구멍) */
function MiniLp({ size, label }: { size: 46 | 40; label: (typeof LABELS)[number] }) {
  const [labelR, ringR] = size === 46 ? [8, 10] : [7, 9];
  return (
    <span
      aria-hidden
      className="relative shrink-0 rounded-full shadow-[0_2px_6px_rgb(0_0_0/0.3)]"
      style={{
        width: u(size),
        height: u(size),
        background: `radial-gradient(circle, var(--color-${label}) 0 ${u(labelR)}, var(--color-lp-ring) ${u(labelR)} ${u(ringR)}, transparent ${u(ringR)}), repeating-radial-gradient(circle, var(--color-mini-lp) 0 ${u(2)}, var(--color-mini-groove) ${u(2)} ${u(3)})`,
      }}
    >
      <span
        className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-lp-groove"
        style={{ width: u(4), height: u(4) }}
      />
    </span>
  );
}

function Radio({ checked }: { checked: boolean }) {
  return checked ? (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-cream text-campaign"
      style={{ width: u(24), height: u(24) }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="stroke-current"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ width: u(15), height: u(15) }}
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  ) : (
    <span
      aria-hidden
      className="shrink-0 rounded-full border-[1.5px] border-cream/35"
      style={{ width: u(24), height: u(24) }}
    />
  );
}
