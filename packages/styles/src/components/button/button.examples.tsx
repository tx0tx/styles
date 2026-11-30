import { ArrowRightIcon, SaveIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "./button.tsx";

export function Variants() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
      <Button>Solid</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  );
}

export function Tones() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
      <Button tone="accent" startIcon={<SaveIcon size="1em" aria-hidden />}>
        Save changes
      </Button>
      <Button tone="neutral" endIcon={<ArrowRightIcon size="1em" aria-hidden />}>
        Continue
      </Button>
      <Button tone="danger">Delete project</Button>
      <Button tone="danger" variant="soft">
        Remove
      </Button>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  );
}

export function Loading() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      onClick={() => {
        setLoading(true);
        window.setTimeout(() => setLoading(false), 1500);
      }}
    >
      {loading ? "Saving" : "Save"}
    </Button>
  );
}

export function AsLink() {
  return (
    <Button variant="outline" render={<a href="#pricing" />}>
      View pricing
    </Button>
  );
}

export function Disabled() {
  return (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <Button disabled>Solid</Button>
      <Button disabled variant="outline">
        Outline
      </Button>
    </div>
  );
}
