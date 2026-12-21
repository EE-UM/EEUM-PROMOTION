import type { CSSProperties } from "react";

import { u } from "@/components/player/NowPlaying";
import { PillLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";

const SCALE: CSSProperties = { ["--u" as string]: "calc(min(100vw, 430px) / 390)" };

export default function NotFound() {
  return (
    <main
      className="mx-auto flex min-h-dvh flex-col items-center justify-center text-center"
      style={{ ...SCALE, width: u(390), gap: u(28) }}
    >
      <h1 className="font-bold text-cream" style={{ fontSize: u(22) }}>
        {campaignCopy.friend.notFound}
      </h1>
      <PillLink href="/make" width={216}>
        {campaignCopy.home.cta}
      </PillLink>
    </main>
  );
}
