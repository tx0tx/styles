import { ArrowRightIcon } from "lucide-react";
import { Button } from "../button/button.tsx";
import { CTA } from "./cta.tsx";

export function Subtle() {
  return (
    <CTA
      title="Ship your first release today"
      description="Free for small teams. No credit card, and you can export everything later."
      actions={
        <>
          <Button size="lg" endIcon={<ArrowRightIcon size="1em" aria-hidden />}>
            Start for free
          </Button>
          <Button size="lg" variant="ghost" tone="neutral">
            Talk to sales
          </Button>
        </>
      }
    />
  );
}

export function AccentBanner() {
  return (
    <CTA
      tone="accent"
      align="start"
      title="Your next deploy is two minutes away"
      description="Connect a repository and we will do the rest."
      actions={
        <Button size="lg" tone="neutral">
          Connect a repository
        </Button>
      }
    />
  );
}

export function Inverted() {
  return (
    <CTA
      tone="inverted"
      title="See it with your own data"
      description="A thirty-minute walkthrough, tailored to your stack."
      actions={<Button size="lg">Book a walkthrough</Button>}
    />
  );
}
