"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { u } from "@/components/player/NowPlaying";
import { Chevron } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";
import type { CampaignCard } from "@/lib/types";

const copy = campaignCopy.done;

/** 배경색 — 값은 lib/og/card-art.tsx STORY_BGS 와 같은 토큰 */
const BGS = [
  { key: "red", swatch: "bg-campaign" },
  { key: "brown", swatch: "bg-spindle" },
  { key: "black", swatch: "bg-vinyl" },
] as const;
type Bg = (typeof BGS)[number]["key"];

/** 카카오톡 인앱 브라우저 — 파일 공유(Web Share)가 막혀 있는 경우가 많다 */
const isKakaoInApp = () => /KAKAOTALK/i.test(navigator.userAgent);
const noop = () => () => {};

/**
 * 인스타 스토리 공유.
 * 웹은 Instagram 스티커 공유(앱 전용)를 못 써서, 스토리 이미지(1080×1920)를 공유 시트로 넘기고
 * 그 직전에 카드 링크를 복사해 둔다 → 사용자가 Instagram → 스토리 → 링크 스티커에 붙여 넣는다.
 */
export function StorySheetBody({
  card,
  cardUrl,
  notify,
  onBack,
}: {
  card: CampaignCard;
  cardUrl: string;
  notify: (message: string) => void;
  onBack: () => void;
}) {
  const [bg, setBg] = useState<Bg>("red");
  const [files, setFiles] = useState<Partial<Record<Bg, File>>>({});
  const inKakao = useSyncExternalStore(noop, isKakaoInApp, () => false);
  const src = `/c/${card.cardId}/story?bg=${bg}`;
  const file = files[bg];
  const params = { card_id: card.cardId, bg };

  // 고른 색의 이미지를 미리 받아 둔다 — 공유 시트는 탭 직후(사용자 동작 안)에 열어야 해서
  useEffect(() => {
    if (files[bg]) return;
    const ctrl = new AbortController();
    fetch(src, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => {
        const f = new File([blob], `eeum-lp-${card.cardId}-${bg}.png`, { type: "image/png" });
        setFiles((prev) => ({ ...prev, [bg]: f }));
      })
      .catch(() => {
        if (!ctrl.signal.aborted) notify(copy.storyFailed);
      });
    return () => ctrl.abort();
  }, [bg, src, files, card.cardId, notify]);

  const download = (f: File) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const share = () => {
    if (!file) return;
    // 공유 시트와 클립보드 모두 사용자 동작이 필요해서 await 없이 같은 탭 안에서 부른다
    void navigator.clipboard?.writeText(cardUrl).catch(() => undefined);
    if (navigator.canShare?.({ files: [file] })) {
      navigator
        .share({ files: [file] })
        .then(() => {
          track({ name: "share_story", params: { ...params, method: "web_share" } });
          notify(copy.storyLinkCopied);
        })
        .catch(() => undefined); // 사용자가 공유 시트를 닫음
      return;
    }
    download(file);
    track({ name: "share_story", params: { ...params, method: "download" } });
    notify(copy.storySaved);
  };

  const save = () => {
    if (!file) return;
    download(file);
    track({ name: "share_story", params: { ...params, method: "download" } });
    notify(copy.storySaved);
  };

  const openExternal = () => {
    track({ name: "share_story", params: { ...params, method: "open_external" } });
    const url = new URL(window.location.href);
    url.searchParams.set("share", "story");
    window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(url.toString())}`;
  };

  return (
    <>
      <div className="flex items-center" style={{ marginTop: u(14), gap: u(4) }}>
        <button
          type="button"
          onClick={onBack}
          aria-label={copy.storyBack}
          className="-ml-2 grid place-items-center"
          style={{ width: u(36), height: u(36) }}
        >
          <Chevron size={22} dir="left" />
        </button>
        <h2 id="share-title" className="font-bold" style={{ fontSize: u(19) }}>
          {copy.storyTitle}
        </h2>
      </div>
      <p className="text-campaign/70" style={{ fontSize: u(13), marginTop: u(2) }}>
        {copy.storyBody}
      </p>

      <div className="flex justify-center" style={{ marginTop: u(16) }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 길게 눌러 사진에 저장할 수 있게 원본 PNG 를 그대로 보여 준다 */}
        <img
          key={bg}
          src={src}
          alt={copy.storyPreviewAlt}
          width={1080}
          height={1920}
          className="rounded-[12px] bg-campaign/10 shadow-[0_8px_20px_rgb(40_8_8/0.25)]"
          style={{ width: "auto", height: `min(${u(300)}, 38dvh)` }}
        />
      </div>

      <div
        role="radiogroup"
        aria-label={copy.storyColorLabel}
        className="flex justify-center"
        style={{ gap: u(14), marginTop: u(16) }}
      >
        {BGS.map((b) => (
          <button
            key={b.key}
            type="button"
            role="radio"
            aria-checked={bg === b.key}
            aria-label={copy.storyColors[b.key]}
            onClick={() => setBg(b.key)}
            className={`rounded-full ${b.swatch} ${bg === b.key ? "ring-2 ring-campaign ring-offset-2 ring-offset-cream" : "ring-1 ring-campaign/20"}`}
            style={{ width: u(40), height: u(40) }}
          />
        ))}
      </div>

      {inKakao ? (
        <>
          <p className="text-center text-campaign/80" style={{ fontSize: u(13), marginTop: u(16) }}>
            {copy.storyKakao}
          </p>
          <button
            type="button"
            onClick={openExternal}
            autoFocus
            className="w-full rounded-full bg-campaign font-bold text-cream"
            style={{ height: u(52), marginTop: u(10), fontSize: u(16) }}
          >
            {copy.storyOpenExternal}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={share}
          disabled={!file}
          autoFocus
          className="w-full rounded-full bg-campaign font-bold text-cream disabled:opacity-60"
          style={{ height: u(52), marginTop: u(18), fontSize: u(16) }}
        >
          {file ? copy.storyShare : copy.storyPreparing}
        </button>
      )}
      <button
        type="button"
        onClick={save}
        disabled={!file}
        className="w-full font-semibold text-campaign/80 disabled:opacity-60"
        style={{ height: u(40), marginTop: u(4), fontSize: u(14) }}
      >
        {copy.storySave}
      </button>
      <p className="text-center text-campaign/60" style={{ fontSize: u(11), marginTop: u(2) }}>
        {copy.storyLongPress}
      </p>
    </>
  );
}
