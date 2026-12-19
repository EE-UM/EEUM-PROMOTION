"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";
import { MESSAGE_MAX_LENGTH, type Song } from "@/lib/types";

type SearchState =
  { kind: "idle" } | { kind: "loading" } | { kind: "done"; songs: Song[] } | { kind: "error" };

const copy = campaignCopy.make;

/** 올해의 노래 남기기: 곡 1개 선택 + 한 줄 → POST /api/cards → 카드 페이지로 */
export function MakeForm() {
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState<SearchState>({ kind: "idle" });
  const [song, setSong] = useState<Song | null>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => track({ name: "make_start" }), []);

  // 입력이 멈추고 300ms 뒤 검색 (외부 API 동기화)
  useEffect(() => {
    const q = term.trim();
    if (!q) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ kind: "loading" });
      try {
        const res = await fetch(`/api/music/search?term=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        setSearch({ kind: "done", songs: await res.json() });
      } catch (e) {
        if (!ctrl.signal.aborted) setSearch({ kind: "error" });
        void e;
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [term]);

  const togglePreview = (s: Song) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (previewing === s.previewMusicUrl && !audio.paused) {
      audio.pause();
      return;
    }
    audio.src = s.previewMusicUrl;
    audio.play().catch(() => setPreviewing(null));
  };

  const select = (s: Song) => {
    setSong(s);
    track({ name: "song_select", params: { song: `${s.songName} - ${s.artistName}` } });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!song || !message.trim() || submitting) return;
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
      audioRef.current?.pause();
      track({ name: "card_created", params: { card_id: body.cardId } });
      router.push(`/c/${body.cardId}`);
    } catch {
      setError(copy.failed);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <Link href="/" className="-ml-2 self-start p-2 text-[15px] font-semibold text-cream-muted">
        ← {copy.back}
      </Link>
      <h1 className="mt-4 text-[26px] font-bold tracking-tight text-cream">{copy.heading}</h1>

      {song ? (
        <div className="mt-6 flex items-center gap-4 rounded-3xl border border-cream/20 bg-cream/[0.06] p-4">
          <Image
            src={song.artworkUrl}
            alt=""
            width={56}
            height={56}
            className="size-14 rounded-lg"
            unoptimized
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-bold text-cream">{song.songName}</p>
            <p className="truncate text-[14px] text-cream-muted">{song.artistName}</p>
          </div>
          <button
            type="button"
            onClick={() => setSong(null)}
            className="shrink-0 rounded-full border border-cream/30 px-3 py-2 text-[13px] font-semibold text-cream"
          >
            {copy.reselect}
          </button>
        </div>
      ) : (
        <>
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="mt-6 h-12 w-full rounded-full bg-cream/10 px-5 text-[16px] text-cream placeholder:text-cream-muted/70 focus:bg-cream/15 focus:outline-none"
            autoFocus
          />
          <ul className="mt-3 flex-1 space-y-1" aria-live="polite">
            {search.kind === "loading" && (
              <li className="py-6 text-center text-cream-muted">{copy.searching}</li>
            )}
            {search.kind === "error" && (
              <li className="py-6 text-center text-cream-muted">{copy.searchError}</li>
            )}
            {search.kind === "done" && search.songs.length === 0 && (
              <li className="py-6 text-center text-cream-muted">{copy.searchEmpty}</li>
            )}
            {search.kind === "done" &&
              search.songs.map((s) => (
                <li key={`${s.songName}-${s.artistName}-${s.previewMusicUrl}`}>
                  <div className="flex items-center gap-3 rounded-2xl p-2 hover:bg-cream/[0.06]">
                    <button
                      type="button"
                      onClick={() => togglePreview(s)}
                      aria-label={`${s.songName} 미리듣기`}
                      className="relative size-12 shrink-0 overflow-hidden rounded-lg"
                    >
                      <Image src={s.artworkUrl} alt="" fill sizes="48px" unoptimized />
                      <span className="absolute inset-0 grid place-items-center bg-vinyl/40 text-cream">
                        {previewing === s.previewMusicUrl ? "❚❚" : "▶"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => select(s)}
                      className="min-w-0 flex-1 py-1 text-left"
                    >
                      <p className="truncate text-[15px] font-semibold text-cream">{s.songName}</p>
                      <p className="truncate text-[13px] text-cream-muted">{s.artistName}</p>
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        </>
      )}

      {song && (
        <div className="mt-6 flex flex-1 flex-col">
          <label htmlFor="message" className="text-[14px] font-semibold text-cream-muted">
            {copy.messageLabel}
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX_LENGTH))}
            placeholder={copy.messagePlaceholder}
            rows={3}
            className="mt-2 w-full resize-none rounded-3xl bg-cream/10 p-5 text-[17px] leading-relaxed font-semibold text-cream placeholder:text-cream-muted/70 focus:bg-cream/15 focus:outline-none"
            autoFocus
          />
          <p className="mt-2 text-right text-[13px] text-cream-muted tabular-nums">
            {message.length}/{MESSAGE_MAX_LENGTH}
          </p>
          {error && (
            <p role="alert" className="mt-2 text-[14px] font-semibold text-cream">
              {error}
            </p>
          )}
          <div className="mt-auto pt-6">
            <PrimaryButton type="submit" disabled={!message.trim() || submitting}>
              {submitting ? copy.submitting : copy.submit}
            </PrimaryButton>
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        onPlay={(e) => setPreviewing(e.currentTarget.src)}
        onPause={() => setPreviewing(null)}
      />
    </form>
  );
}
