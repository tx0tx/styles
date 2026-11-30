import { PencilIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { IconButton } from "./icon-button.tsx";

export function Variants() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton variant="solid" aria-label="Add item">
        <PlusIcon size="1em" aria-hidden />
      </IconButton>
      <IconButton variant="soft" aria-label="Edit profile">
        <PencilIcon size="1em" aria-hidden />
      </IconButton>
      <IconButton variant="outline" aria-label="Close panel">
        <XIcon size="1em" aria-hidden />
      </IconButton>
      <IconButton variant="ghost" aria-label="Edit profile">
        <PencilIcon size="1em" aria-hidden />
      </IconButton>
    </div>
  );
}

export function Shapes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton shape="square" variant="soft" aria-label="Add item">
        <PlusIcon size="1em" aria-hidden />
      </IconButton>
      <IconButton shape="round" variant="soft" aria-label="Add item">
        <PlusIcon size="1em" aria-hidden />
      </IconButton>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton size="sm" variant="outline" aria-label="Edit profile">
        <PencilIcon size="1em" aria-hidden />
      </IconButton>
      <IconButton size="md" variant="outline" aria-label="Edit profile">
        <PencilIcon size="1em" aria-hidden />
      </IconButton>
      <IconButton size="lg" variant="outline" aria-label="Edit profile">
        <PencilIcon size="1em" aria-hidden />
      </IconButton>
    </div>
  );
}

export function States() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton tone="danger" variant="soft" aria-label="Delete comment">
        <Trash2Icon size="1em" aria-hidden />
      </IconButton>
      <IconButton variant="outline" loading aria-label="Saving">
        <PencilIcon size="1em" aria-hidden />
      </IconButton>
      <IconButton variant="outline" disabled aria-label="Edit profile">
        <PencilIcon size="1em" aria-hidden />
      </IconButton>
    </div>
  );
}
