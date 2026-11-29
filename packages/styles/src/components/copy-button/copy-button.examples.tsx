import { useState } from "react";
import { CopyButton } from "./copy-button.tsx";

export function InstallCommand() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <code>pnpm add @jplimack/styles</code>
      <CopyButton value="pnpm add @jplimack/styles" size="sm" />
    </div>
  );
}

export function IconOnly() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <code>sk_live_4eC39HqLyjWDarjtT1zdp7dc</code>
      <CopyButton
        value="sk_live_4eC39HqLyjWDarjtT1zdp7dc"
        iconOnly
        variant="ghost"
        label="Copy API key"
        copiedLabel="API key copied"
      />
    </div>
  );
}

export function Translated() {
  return (
    <CopyButton
      value="https://example.com/invite/7Hk2"
      label="Einladungslink kopieren"
      copiedLabel="Kopiert"
      failedLabel="Kopieren fehlgeschlagen"
    />
  );
}

export function HandlingFailure() {
  const [message, setMessage] = useState("");
  return (
    <div style={{ display: "grid", gap: "0.5rem", justifyItems: "start" }}>
      <CopyButton
        value="ssh://git@example.com/team/repo.git"
        variant="soft"
        label="Copy clone URL"
        onCopy={() => setMessage("Clone URL copied.")}
        onCopyError={(error) => setMessage(`Could not copy: ${error.message}`)}
      />
      <p style={{ margin: 0, fontSize: "0.875rem" }}>{message}</p>
    </div>
  );
}
