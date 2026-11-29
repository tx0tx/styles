import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.tsx";

export function Basic() {
  return (
    <Collapsible style={{ maxWidth: "28rem" }}>
      <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
      <CollapsibleContent>
        Retry failed requests up to three times and cache responses for five minutes.
      </CollapsibleContent>
    </Collapsible>
  );
}

export function OpenByDefault() {
  return (
    <Collapsible defaultOpen style={{ maxWidth: "28rem" }}>
      <CollapsibleTrigger>Release notes</CollapsibleTrigger>
      <CollapsibleContent>
        Faster builds, a new command palette and fixes for keyboard focus in dialogs.
      </CollapsibleContent>
    </Collapsible>
  );
}

export function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} style={{ maxWidth: "28rem" }}>
      <CollapsibleTrigger indicator={open ? "Hide" : "Show"}>
        Environment variables
      </CollapsibleTrigger>
      <CollapsibleContent>
        NODE_ENV, API_URL and FEATURE_FLAGS are set for this project.
      </CollapsibleContent>
    </Collapsible>
  );
}

export function Disabled() {
  return (
    <Collapsible disabled style={{ maxWidth: "28rem" }}>
      <CollapsibleTrigger>Team settings (admins only)</CollapsibleTrigger>
      <CollapsibleContent>Only admins can change these.</CollapsibleContent>
    </Collapsible>
  );
}
