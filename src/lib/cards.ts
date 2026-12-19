import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getCard } from "@/lib/eeum-api";

/**
 * 카드 페이지·OG 이미지·스토리 이미지가 같이 쓰는 캐시된 조회. 카드는 만든 뒤 바뀌지 않는다
 * (숨김 처리 시 최대 cacheLife 동안 보일 수 있음 → 급하면 revalidateTag(`card:${id}`)).
 */
export async function getCachedCard(cardId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`card:${cardId}`);
  return getCard(cardId);
}
