import { Callout } from "./callout.tsx";

export function Note() {
  return (
    <Callout title="Note" style={{ maxWidth: "36rem" }}>
      Theme tokens are read at runtime, so changing them does not require a rebuild.
    </Callout>
  );
}

export function Tip() {
  return (
    <Callout tone="tip" title="Tip" style={{ maxWidth: "36rem" }}>
      Wrap a section in a theme scope to preview a different palette without touching the rest of
      the page.
    </Callout>
  );
}

export function Warning() {
  return (
    <Callout tone="warning" title="Warning" style={{ maxWidth: "36rem" }}>
      Overriding a primitive colour step skips light and dark handling. Override the semantic token
      instead.
    </Callout>
  );
}

export function Danger() {
  return (
    <Callout tone="danger" title="Breaking change" style={{ maxWidth: "36rem" }}>
      <p>
        Version 3 removes the <code>legacy</code> prop.
      </p>
      <p>
        Replace it with the <code>variant</code> prop before upgrading.
      </p>
    </Callout>
  );
}

export function WithoutTitle() {
  return (
    <Callout tone="tip" icon={null} style={{ maxWidth: "36rem" }}>
      Tip: a callout works without a title or icon for short asides.
    </Callout>
  );
}
