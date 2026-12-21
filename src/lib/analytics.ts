"use client";

import { env } from "@/lib/env";

/**
 * GA4 이벤트 래퍼. NEXT_PUBLIC_GA_ID 가 없으면 아무것도 하지 않는다.
 * 이벤트 이름은 여기서만 정의한다.
 * 퍼널: needle_drop → make_start → song_select → card_created → share_sheet_open → share_* / playlist_click
 *       친구 랜딩: needle_drop → friend_make_click / friend_reply_click
 */
export type CampaignEvent =
  | { name: "needle_drop"; params: { card_id?: string } }
  | { name: "random_next"; params: { card_id?: string } }
  | { name: "make_start"; params?: undefined }
  | { name: "song_select"; params: { song: string } }
  | { name: "card_created"; params: { card_id: string } }
  | { name: "share_sheet_open"; params: { card_id: string } }
  | { name: "friend_make_click"; params: { card_id: string } }
  | { name: "friend_reply_click"; params: { card_id: string } }
  | { name: "share_kakao"; params: { card_id: string } }
  | {
      name: "share_story";
      params: { card_id: string; method: "web_share" | "download" | "open_external"; bg: string };
    }
  | { name: "copy_link"; params: { card_id: string } }
  | { name: "playlist_click"; params: { card_id: string } };

type Gtag = (command: "event", name: string, params?: Record<string, unknown>) => void;

export function track(event: CampaignEvent) {
  if (!env.gaId || typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", event.name, event.params);
}
