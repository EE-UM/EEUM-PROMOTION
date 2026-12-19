"use client";

import Link from "next/link";
import Script from "next/script";
import { useState } from "react";

import { PrimaryLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";
import { absoluteUrl, eeumWriteUrl, env } from "@/lib/env";
import type { CampaignCard } from "@/lib/types";

const copy = campaignCopy.card;
const KAKAO_SDK = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";

type KakaoSdk = {
  isInitialized: () => boolean;
  init: (key: string) => void;
  Share: { sendDefault: (options: Record<string, unknown>) => void };
};
const kakao = () => (window as unknown as { Kakao?: KakaoSdk }).Kakao;

/**
 * 카드 페이지 하단: 이음에서 답장 받기(메인 CTA) + 카카오톡 / 인스타 스토리 / 링크 공유.
 */
export function ShareActions({ card }: { card: CampaignCard }) {
  const [toast, setToast] = useState<string | null>(null);
  const cardUrl = absoluteUrl(`/c/${card.cardId}`);
  const params = { card_id: card.cardId };

  const notify = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2400);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(cardUrl).catch(() => undefined);
    track({ name: "copy_link", params });
    notify(copy.copied);
  };

  const shareKakao = () => {
    const sdk = kakao();
    if (!env.kakaoJsKey || !sdk) return void copyLink();
    if (!sdk.isInitialized()) sdk.init(env.kakaoJsKey);
    sdk.Share.sendDefault({
      objectType: "feed",
      content: {
        title: `${card.songName} — ${card.artistName}`,
        description: `“${card.message}”`,
        imageUrl: absoluteUrl(`/c/${card.cardId}/opengraph-image`),
        imageWidth: 1200,
        imageHeight: 630,
        link: { mobileWebUrl: cardUrl, webUrl: cardUrl },
      },
      buttons: [{ title: copy.kakaoButton, link: { mobileWebUrl: cardUrl, webUrl: cardUrl } }],
    });
    track({ name: "share_kakao", params });
  };

  /**
   * 웹에서 인스타 스토리로 바로 보내는 API 는 없다. 모바일은 이미지 파일을 공유 시트(Web Share)로 넘기고
   * 사용자가 Instagram → 스토리를 고른다. 지원하지 않으면(데스크톱, 일부 인앱 브라우저) 이미지를 내려받는다.
   */
  const shareStory = async () => {
    const res = await fetch(`/c/${card.cardId}/story`);
    if (!res.ok) return notify(campaignCopy.make.failed);
    const blob = await res.blob();
    const file = new File([blob], `eeum-lp-${card.cardId}.png`, { type: "image/png" });

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        track({ name: "share_story", params: { ...params, method: "web_share" } });
      } catch {
        // 사용자가 공유 시트를 닫음
      }
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(a.href);
    track({ name: "share_story", params: { ...params, method: "download" } });
    notify(copy.storySaved);
  };

  return (
    <div className="flex flex-col gap-3">
      {env.kakaoJsKey && <Script src={KAKAO_SDK} strategy="lazyOnload" crossOrigin="anonymous" />}

      <div className="flex justify-center gap-2">
        <ShareChip onClick={shareKakao}>{copy.shareKakao}</ShareChip>
        <ShareChip onClick={shareStory}>{copy.shareStory}</ShareChip>
        <ShareChip onClick={copyLink}>{copy.copyLink}</ShareChip>
      </div>

      <PrimaryLink
        href={eeumWriteUrl(card.cardId)}
        onClick={() => track({ name: "playlist_click", params })}
      >
        {copy.makePlaylist}
      </PrimaryLink>
      <Link
        href="/make"
        className="py-1 text-center text-[14px] font-semibold text-cream-muted underline underline-offset-4"
      >
        {copy.makeMine}
      </Link>

      <p
        role="status"
        className={`pointer-events-none fixed inset-x-0 top-6 mx-auto w-fit rounded-full bg-vinyl px-4 py-2 text-[14px] font-semibold text-cream transition-opacity ${toast ? "opacity-100" : "opacity-0"}`}
      >
        {toast}
      </p>
    </div>
  );
}

function ShareChip({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-11 shrink-0 rounded-full bg-vinyl/80 px-4 text-[13px] font-semibold whitespace-nowrap text-cream backdrop-blur transition-transform active:scale-95"
    >
      {children}
    </button>
  );
}
