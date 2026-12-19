import { PrimaryLink } from "@/components/ui/PrimaryButton";
import { campaignCopy } from "@/content/campaign";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col items-center justify-center gap-8 px-6 text-center">
      <h1 className="text-[24px] font-bold text-cream">{campaignCopy.card.notFound}</h1>
      <PrimaryLink href="/make">{campaignCopy.home.cta}</PrimaryLink>
    </main>
  );
}
