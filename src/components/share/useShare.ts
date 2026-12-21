"use client";

import { useState } from "react";

import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";
import { absoluteUrl, env } from "@/lib/env";
import type { CampaignCard } from "@/lib/types";

const copy = campaignCopy.done;
export const KAKAO_SDK = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";

type KakaoSdk = {
  isInitialized: () => boolean;
  init: (key: string) => void;
  Share: { sendDefault: (options: Record<string, unknown>) => void };
};
const kakao = () => (window as unknown as { Kakao?: KakaoSdk }).Kakao;

/** 3-1 공유 시트의 동작: 카카오톡(3-2 피드 템플릿) / 인스타 스토리 / 링크 복사 */
export function useShare(card: CampaignCard) {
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

  /** 3-2 카카오톡 피드: 이미지(1:1) · 제목 · 설명 · 버튼 1개. 버튼은 친구 랜딩(3-4)으로 */
  const shareKakao = () => {
    const sdk = kakao();
    if (!env.kakaoJsKey || !sdk) return void copyLink();
    if (!sdk.isInitialized()) sdk.init(env.kakaoJsKey);
    const link = { mobileWebUrl: cardUrl, webUrl: cardUrl };
    sdk.Share.sendDefault({
      objectType: "feed",
      content: {
        title: copy.shareTitle,
        description: `${card.songName} · ${card.artistName} | ${copy.kakaoPreview}`,
        imageUrl: absoluteUrl(`/c/${card.cardId}/kakao`),
        imageWidth: 800,
        imageHeight: 800,
        link,
      },
      buttons: [{ title: copy.kakaoButton, link }],
    });
    track({ name: "share_kakao", params });
  };

  /**
   * 웹에서 인스타 스토리로 바로 보내는 API 는 없다. 모바일은 이미지 파일을 공유 시트(Web Share)로 넘기고
   * 사용자가 Instagram → 스토리를 고른다. 지원하지 않으면(데스크톱, 일부 인앱 브라우저) 이미지를 내려받는다.
   */
  const shareStory = async () => {
    const res = await fetch(`/c/${card.cardId}/story`).catch(() => null);
    if (!res?.ok) return notify(copy.storyFailed);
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

  return { toast, copyLink, shareKakao, shareStory };
}
