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

/** 3-1 공유 시트의 동작: 카카오톡(3-2 피드 템플릿) / 링크 복사. 인스타 스토리는 StorySheet */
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

  return { toast, notify, cardUrl, copyLink, shareKakao };
}
