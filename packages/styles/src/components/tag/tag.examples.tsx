import { useState } from "react";
import { Tag } from "./tag.tsx";

export function Tones() {
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      <Tag>Design</Tag>
      <Tag tone="accent">Frontend</Tag>
      <Tag tone="success">Shipped</Tag>
      <Tag tone="warning">Needs review</Tag>
      <Tag tone="danger">Blocked</Tag>
      <Tag tone="info">Research</Tag>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      <Tag size="sm">Small</Tag>
      <Tag size="md">Medium</Tag>
    </div>
  );
}

export function Removable() {
  const [labels, setLabels] = useState(["Accessibility", "Performance", "Security"]);
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {labels.map((label) => (
        <Tag
          key={label}
          tone="accent"
          onRemove={() => setLabels((current) => current.filter((item) => item !== label))}
        >
          {label}
        </Tag>
      ))}
    </div>
  );
}

export function FilterChips() {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form-control semantics; role=group is the intended grouping.
    <div
      role="group"
      aria-label="Filter by status"
      style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
    >
      <Tag selectable defaultSelected tone="accent">
        Open
      </Tag>
      <Tag selectable tone="accent">
        In progress
      </Tag>
      <Tag selectable tone="accent">
        Closed
      </Tag>
      <Tag selectable disabled tone="accent">
        Archived
      </Tag>
    </div>
  );
}

export function TranslatedRemove() {
  return (
    <Tag tone="info" removeLabel="Entfernen" onRemove={() => {}}>
      Barrierefreiheit
    </Tag>
  );
}
