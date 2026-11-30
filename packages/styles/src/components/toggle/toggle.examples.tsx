import { BookmarkIcon } from "lucide-react";
import { useState } from "react";
import { Toggle } from "./toggle.tsx";

export function Basic() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Toggle>Notify me</Toggle>
      <Toggle defaultPressed>Auto-save</Toggle>
      <Toggle disabled>Locked</Toggle>
    </div>
  );
}

export function Outline() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Toggle variant="outline" size="sm">
        Small
      </Toggle>
      <Toggle variant="outline">Medium</Toggle>
      <Toggle variant="outline" size="lg" defaultPressed>
        Large
      </Toggle>
    </div>
  );
}

export function IconOnly() {
  return (
    <Toggle aria-label="Bookmark" variant="outline">
      <BookmarkIcon size="1em" aria-hidden />
    </Toggle>
  );
}

export function Controlled() {
  const [pressed, setPressed] = useState(true);
  return (
    <div style={{ display: "grid", gap: "0.5rem", justifyItems: "start" }}>
      <Toggle pressed={pressed} onPressedChange={setPressed} variant="outline">
        Dark preview
      </Toggle>
      <p style={{ margin: 0, fontSize: "0.875rem" }}>Preview is {pressed ? "dark" : "light"}.</p>
    </div>
  );
}
