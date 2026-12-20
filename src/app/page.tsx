import { TurntableStage } from "@/components/turntable/TurntableStage";
import { PrimaryLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";

export default function Home() {
  return (
    <TurntableStage
      footerAfterPlay
      footerOnLabel
      footer={
        <PrimaryLink href="/make" variant="onLabel">
          {campaignCopy.home.cta}
        </PrimaryLink>
      }
    />
  );
}
