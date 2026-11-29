import { CodeBlock } from "./code-block.tsx";

const CONFIG = `export default {
  name: "web",
  port: 3000,
  features: ["search", "billing"],
};`;

export function Basic() {
  return <CodeBlock title="config.ts">{CONFIG}</CodeBlock>;
}

export function LineNumbersAndHighlights() {
  return (
    <CodeBlock title="config.ts" lineNumbers highlightLines={[2, 3]}>
      {CONFIG}
    </CodeBlock>
  );
}

export function WrapToggle() {
  return (
    <CodeBlock title="deploy.sh" wrapToggle style={{ maxWidth: "28rem" }}>
      {
        "curl --fail --silent --show-error --location https://example.com/releases/latest/download/installer.sh | sh"
      }
    </CodeBlock>
  );
}

export function PreTokenised() {
  return (
    <CodeBlock title="greet.ts" lineNumbers>
      <>
        <b>const</b> name = <i>{'"Ada"'}</i>
        {";"}
      </>
      <>
        console.<b>log</b>({'"Hello, "'} + name);
      </>
    </CodeBlock>
  );
}

export function CopyWithoutPrompt() {
  return (
    <CodeBlock regionLabel="Install command" copyValue="pnpm add @jplimack/styles">
      {"$ pnpm add @jplimack/styles"}
    </CodeBlock>
  );
}
