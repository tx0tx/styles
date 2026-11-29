import { Text } from "../text/text.tsx";
import { Code } from "./code.tsx";

export function InSentence() {
  return (
    <Text>
      Run <Code>pnpm install</Code> once, then start the dev server with <Code>pnpm dev</Code>.
    </Text>
  );
}

export function LongValue() {
  return (
    <div style={{ maxWidth: "20rem" }}>
      <Text>
        Set <Code>STRIPE_WEBHOOK_SIGNING_SECRET_PRODUCTION_EU_WEST</Code> in your environment.
      </Text>
    </div>
  );
}
