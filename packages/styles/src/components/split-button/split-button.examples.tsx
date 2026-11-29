import { useState } from "react";
import { SplitButton } from "./split-button.tsx";

export function MergeOptions() {
  const [last, setLast] = useState("Nothing merged yet");
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <SplitButton
        aria-label="Merge options"
        onClick={() => setLast("Merged with a merge commit")}
        items={[
          { value: "squash", label: "Squash and merge", onSelect: () => setLast("Squashed") },
          { value: "rebase", label: "Rebase and merge", onSelect: () => setLast("Rebased") },
          { value: "admin", label: "Merge without waiting", disabled: true },
        ]}
      >
        Merge pull request
      </SplitButton>
      <p style={{ margin: 0, fontSize: "0.875rem" }}>{last}</p>
    </div>
  );
}

export function Outline() {
  return (
    <SplitButton
      aria-label="Export options"
      variant="outline"
      tone="neutral"
      items={[
        { value: "csv", label: "Export as CSV" },
        { value: "xlsx", label: "Export as Excel" },
        { value: "json", label: "Export as JSON" },
      ]}
    >
      Export
    </SplitButton>
  );
}

export function Sizes() {
  const items = [
    { value: "draft", label: "Save as draft" },
    { value: "schedule", label: "Schedule" },
  ];
  return (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
      <SplitButton aria-label="Publish options, small" size="sm" items={items}>
        Publish
      </SplitButton>
      <SplitButton aria-label="Publish options, large" size="lg" variant="soft" items={items}>
        Publish
      </SplitButton>
    </div>
  );
}

export function Disabled() {
  return (
    <SplitButton
      aria-label="Deploy options"
      disabled
      items={[{ value: "preview", label: "Deploy preview" }]}
    >
      Deploy
    </SplitButton>
  );
}
