import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.tsx";

export function SingleSelect() {
  return (
    <ToggleGroup aria-label="Layout" defaultValue={["list"]}>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function MultipleSelect() {
  return (
    <ToggleGroup aria-label="Text formatting" multiple defaultValue={["bold"]} variant="ghost">
      <ToggleGroupItem value="bold" aria-label="Bold">
        <BoldIcon size="1em" aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <ItalicIcon size="1em" aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <UnderlineIcon size="1em" aria-hidden />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Vertical() {
  return (
    <ToggleGroup aria-label="Density" orientation="vertical" defaultValue={["comfortable"]}>
      <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
      <ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
      <ToggleGroupItem value="spacious" disabled>
        Spacious
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Controlled() {
  const [value, setValue] = useState<string[]>(["weekly"]);
  return (
    <div style={{ display: "grid", gap: "0.5rem", justifyItems: "start" }}>
      <ToggleGroup aria-label="Billing period" value={value} onValueChange={setValue} size="sm">
        <ToggleGroupItem value="weekly">Weekly</ToggleGroupItem>
        <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
        <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
      </ToggleGroup>
      <p style={{ margin: 0, fontSize: "0.875rem" }}>Billed {value[0] ?? "never"}.</p>
    </div>
  );
}
