import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Portal } from "./portal.tsx";

const boxStyle = {
  padding: "0.75rem",
  border: "1px dashed currentColor",
  borderRadius: "0.5rem",
} as const;

export function IntoContainer() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <p style={{ margin: 0 }}>This paragraph renders the portal.</p>
      <div style={boxStyle}>
        <strong>Target container</strong>
        <div ref={setTarget} />
      </div>
      {target ? (
        <Portal container={target}>
          <p style={{ margin: "0.5rem 0 0" }}>Rendered into the target, not beside its sibling.</p>
        </Portal>
      ) : null}
    </div>
  );
}

export function IntoBody() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Button variant="outline" onClick={() => setOpen((previous) => !previous)}>
        {open ? "Hide" : "Show"} banner
      </Button>
      {open ? (
        <Portal>
          <div
            role="status"
            style={{ position: "fixed", insetBlockEnd: "1rem", insetInlineStart: "1rem" }}
          >
            Draft saved to your workspace
          </div>
        </Portal>
      ) : null}
    </div>
  );
}

export function SwitchingContainers() {
  const [first, setFirst] = useState<HTMLElement | null>(null);
  const [second, setSecond] = useState<HTMLElement | null>(null);
  const [inFirst, setInFirst] = useState(true);
  const target = inFirst ? first : second;
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Button variant="outline" onClick={() => setInFirst((previous) => !previous)}>
        Move to {inFirst ? "second" : "first"} container
      </Button>
      <div style={{ display: "flex", gap: "0.75rem" }}>
        {/* A portal target must hold no React-rendered children, so each label sits beside its target. */}
        <div style={boxStyle}>
          First
          <span ref={setFirst} />
        </div>
        <div style={boxStyle}>
          Second
          <span ref={setSecond} />
        </div>
      </div>
      {target ? (
        <Portal container={target}>
          <em> (portalled)</em>
        </Portal>
      ) : null}
    </div>
  );
}
