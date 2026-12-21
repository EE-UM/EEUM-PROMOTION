import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FriendCtas } from "@/components/share/FriendCtas";
import { TurntableStage } from "@/components/turntable/TurntableStage";
import { campaignCopy } from "@/content/campaign";
import { getCachedCard } from "@/lib/cards";

type Props = { params: Promise<{ cardId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cardId } = await params;
  const card = await getCachedCard(cardId);
  if (!card) return { title: campaignCopy.friend.notFound, robots: { index: false } };

  const title = campaignCopy.done.shareTitle;
  const description = `${card.songName} · ${card.artistName} — “${card.message}”`;
  return {
    title,
    description,
    alternates: { canonical: `/c/${cardId}` },
    openGraph: { title, description, type: "music.song", url: `/c/${cardId}` },
    twitter: { card: "summary", title, description },
  };
}

/** 3-4 친구가 링크를 열었을 때 — 바늘을 올리면 친구가 고른 노래가 나온다 */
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

  return (
    <TurntableStage
      card={card}
      footerTop={738}
      footerHeight={92}
      footer={<FriendCtas cardId={card.cardId} />}
    />
  );
}
