import type { Metadata } from "next";

import { MakeForm } from "@/components/make/MakeForm";
import { campaignCopy } from "@/content/campaign";

export const metadata: Metadata = {
  title: `${campaignCopy.home.cta} — 이음`,
  alternates: { canonical: "/make" },
};

export default function MakePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-6 pt-10 pb-[max(24px,env(safe-area-inset-bottom))]">
      <MakeForm />
    </main>
  );
}
