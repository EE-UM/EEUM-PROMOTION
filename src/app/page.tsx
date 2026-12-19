import { TurntableStage } from "@/components/turntable/TurntableStage";
import { PrimaryLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";

export default function Home() {
  return (
    <TurntableStage footer={<PrimaryLink href="/make">{campaignCopy.home.cta}</PrimaryLink>} />
  );
}
