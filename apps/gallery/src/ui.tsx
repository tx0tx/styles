import { Button } from "@jplimack/styles";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";

const COPIED_FEEDBACK_MS = 1500;

function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <Button
      size="sm"
      variant="ghost"
      tone="neutral"
      onClick={async () => {
        window.clearTimeout(timer.current);
        try {
          await navigator.clipboard.writeText(text);
          setStatus("copied");
        } catch {
          // The clipboard is unavailable on insecure origins and when permission is denied.
          setStatus("failed");
        }
        timer.current = window.setTimeout(() => setStatus("idle"), COPIED_FEEDBACK_MS);
      }}
    >
      <span aria-live="polite">
        {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}
      </span>
    </Button>
  );
}

/** Keeps one broken preview or page from blanking the whole gallery. */
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | undefined }
> {
  override state: { error: Error | undefined } = { error: undefined };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <p className="g-notice" role="alert">
        This preview failed to render: {this.state.error.message}
      </p>
    );
  }
}

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="g-code">
      <div className="g-code__bar">
        <span>{label}</span>
        <CopyButton text={code} />
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be keyboard reachable */}
      <pre tabIndex={0}>
        <code>{code.trimEnd()}</code>
      </pre>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: ReactNode;
}) {
  return (
    <header className="g-page-header">
      <p className="g-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {lead ? <p className="g-lead">{lead}</p> : null}
    </header>
  );
}

export function Section({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section className="g-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

export function DoDont({ kind, children }: { kind: "do" | "dont"; children: ReactNode }) {
  return (
    <div className="g-dodont" data-kind={kind}>
      <span className="g-dodont__tag">{kind === "do" ? "Do" : "Don't"}</span>
      <div>{children}</div>
    </div>
  );
}
