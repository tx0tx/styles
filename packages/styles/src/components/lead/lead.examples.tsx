import { Heading } from "../heading/heading.tsx";
import { Lead } from "./lead.tsx";

export function UnderHeading() {
  return (
    <div style={{ maxWidth: "36rem", display: "grid", gap: "0.75rem" }}>
      <Heading level={1}>Plans and billing</Heading>
      <Lead>
        Compare plans, manage seats and download invoices. Changes take effect at the start of your
        next billing cycle.
      </Lead>
    </div>
  );
}

export function Standalone() {
  return <Lead>Deploy to the edge in under a minute, with no configuration.</Lead>;
}
