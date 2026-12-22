"use client";

import { PillLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";

/** 3-4: 친구 랜딩 LP 라벨 위 CTA — 홈과 같은 버튼 하나 (클릭은 친구 랜딩 이벤트로 따로 센다) */
export function FriendCtas({ cardId }: { cardId: string }) {
  return (
    <PillLink
      href="/make"
      width={216}
      onClick={() => track({ name: "friend_make_click", params: { card_id: cardId } })}
    >
      {campaignCopy.home.cta}
    </PillLink>
  );
}
