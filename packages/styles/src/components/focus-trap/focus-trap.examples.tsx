import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Input } from "../input/input.tsx";
import { FocusTrap } from "./focus-trap.tsx";

export function InlineEditor() {
  const [editing, setEditing] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Button variant="outline" onClick={() => setEditing(true)}>
        Rename project
      </Button>
      {editing ? (
        <FocusTrap
          style={{ display: "grid", gap: "0.5rem", padding: "1rem", border: "1px solid" }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setEditing(false);
          }}
        >
          <label htmlFor="project-name">Project name</label>
          <Input id="project-name" defaultValue="Northwind dashboard" />
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Button onClick={() => setEditing(false)}>Save</Button>
            <Button variant="ghost" tone="neutral" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </FocusTrap>
      ) : null}
    </div>
  );
}

export function Toggleable() {
  const [active, setActive] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Button variant="soft" onClick={() => setActive((previous) => !previous)}>
        {active ? "Release focus trap" : "Trap focus"}
      </Button>
      <FocusTrap active={active} style={{ display: "flex", gap: "0.5rem" }}>
        <Button variant="outline">First</Button>
        <Button variant="outline">Second</Button>
        <Button variant="outline">Third</Button>
      </FocusTrap>
    </div>
  );
}

export function WithoutRestore() {
  return (
    <FocusTrap active={false} restoreFocus={false} style={{ display: "flex", gap: "0.5rem" }}>
      <Button variant="outline">Back</Button>
      <Button>Continue</Button>
    </FocusTrap>
  );
}
