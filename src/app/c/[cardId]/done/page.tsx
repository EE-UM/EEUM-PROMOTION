import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LpDone } from "@/components/share/LpDone";
import { campaignCopy } from "@/content/campaign";
import { getCachedCard } from "@/lib/cards";

type Props = { params: Promise<{ cardId: string }> };

/** 만든 사람만 보는 화면이라 검색에 노출하지 않는다 */
export const metadata: Metadata = {
  title: `${campaignCopy.done.heading} — 이음`,
  robots: { index: false, follow: false },
};

/** 2-4 LP 완성 (+ 3-1 공유 시트) — /make 에서 저장한 뒤 이동한다 */
export default function DonePage({ params }: Props) {
  return (
    <Suspense fallback={<main className="min-h-dvh" aria-busy />}>
      <DoneView params={params} />
    </Suspense>
  );
}

async function DoneView({ params }: Props) {
  const { cardId } = await params;
  const card = await getCachedCard(cardId);
  if (!card) notFound();
  return <LpDone card={card} />;
}
