import type { Metadata } from "next";

import { type InitialPicks, MakeFlow } from "@/components/make/MakeFlow";
import { campaignCopy } from "@/content/campaign";
import { visiblePickLists } from "@/content/picks";
import { getPickList } from "@/lib/picks";

export const metadata: Metadata = {
  title: `${campaignCopy.make.title} — 이음`,
  alternates: { canonical: "/make" },
};

/**
 * 칩 목록(추천·겨울·K-POP)을 빌드 때 받아 페이지에 넣는다 (getPickList 는 "use cache" + 하루 단위 갱신).
 * 검색이 실패한 목록은 빼고 보내면 브라우저가 /api/music/picks 로 다시 받는다 — 실패는 캐시하지 않는다.
 */
async function loadInitialPicks(): Promise<InitialPicks> {
  const picks: InitialPicks = {};
  for (const l of visiblePickLists) {
    try {
      picks[l.key] = await getPickList(l.key);
    } catch (e) {
      console.error(`[make] pick list ${l.key} failed`, e);
    }
  }
  return picks;
}

/** 2-2 노래 선택 → 2-3 한 줄 작성 */
export default async function MakePage() {
  return <MakeFlow initialPicks={await loadInitialPicks()} />;
}
