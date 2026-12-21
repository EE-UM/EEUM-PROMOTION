"use client";

import { ChevronLink, PillLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";
import { track } from "@/lib/analytics";

const copy = campaignCopy.friend;

/** 3-4: 친구의 노래를 들은 뒤 LP 라벨 위에 나오는 CTA (시안: 둘 다 2-2 노래 선택으로) */
export function FriendCtas({ cardId }: { cardId: string }) {
  return (
    <>
      <PillLink
        href="/make"
        width={256}
        onClick={() => track({ name: "friend_make_click", params: { card_id: cardId } })}
      >
        {copy.cta}
      </PillLink>
      <ChevronLink
        href="/make"
        onClick={() => track({ name: "friend_reply_click", params: { card_id: cardId } })}
      >
        {copy.reply}
      </ChevronLink>
    </>
  );
}
