import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ShareActions } from "@/components/share/ShareActions";
import { TurntableStage } from "@/components/turntable/TurntableStage";
import { campaignCopy } from "@/content/campaign";
import { getCachedCard } from "@/lib/cards";

type Props = { params: Promise<{ cardId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cardId } = await params;
  const card = await getCachedCard(cardId);
  if (!card) return { title: campaignCopy.card.notFound, robots: { index: false } };

  const title = `${card.songName} — ${card.artistName} | 올해의 LP`;
  const description = `“${card.message}”`;
  return {
    title,
    description,
    alternates: { canonical: `/c/${cardId}` },
    openGraph: { title, description, type: "music.song", url: `/c/${cardId}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** 공유된 카드 — 링크를 열면 같은 카드를 턴테이블에 올려 보여준다 */
export default function CardPage({ params }: Props) {
  return (
    <Suspense fallback={<main className="min-h-dvh" aria-busy />}>
      <CardView params={params} />
    </Suspense>
  );
}

async function CardView({ params }: Props) {
  const { cardId } = await params;
  const card = await getCachedCard(cardId);
  if (!card) notFound();

  return <TurntableStage card={card} footer={<ShareActions card={card} />} />;
}
