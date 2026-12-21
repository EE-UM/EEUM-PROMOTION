import { TurntableStage } from "@/components/turntable/TurntableStage";
import { PillLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";

/** 19안 홈 — 바늘을 올리면 누군가의 올해의 노래(랜덤 카드)가 흘러나온다 */
export default function Home() {
  return (
    <TurntableStage
      footerTop={762}
      footer={
        <PillLink href="/make" width={216}>
          {campaignCopy.home.cta}
        </PillLink>
      }
    />
  );
}
