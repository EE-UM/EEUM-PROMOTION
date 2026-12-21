import type { Metadata } from "next";

import { MakeFlow } from "@/components/make/MakeFlow";
import { campaignCopy } from "@/content/campaign";

export const metadata: Metadata = {
  title: `${campaignCopy.make.title} — 이음`,
  alternates: { canonical: "/make" },
};

/** 2-2 노래 선택 → 2-3 한 줄 작성 */
export default function MakePage() {
  return <MakeFlow />;
}
