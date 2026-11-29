import { Text } from "../text/text.tsx";
import { Link } from "./link.tsx";

export function InSentence() {
  return (
    <Text>
      Read the <Link href="#getting-started">getting started guide</Link> or browse the{" "}
      <Link href="#api">API reference</Link>.
    </Text>
  );
}

export function UnderlinePolicies() {
  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <Link href="#pricing">Always underlined</Link>
      <Link href="#pricing" underline="hover">
        Underlined on hover
      </Link>
      <Link href="#pricing" underline="none" tone="neutral">
        Never underlined
      </Link>
    </div>
  );
}

export function External() {
  return (
    <Link href="https://example.com/changelog" external>
      Product changelog
    </Link>
  );
}

export function TranslatedExternal() {
  return (
    <Link href="https://example.com/aide" external externalLabel="(s'ouvre dans un nouvel onglet)">
      Centre d'aide
    </Link>
  );
}

export function RenderedElement() {
  return (
    <Link render={<a href="#settings" data-router="true" />} tone="neutral">
      Account settings
    </Link>
  );
}
