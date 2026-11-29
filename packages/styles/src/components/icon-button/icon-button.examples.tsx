import { CloseIcon, EditIcon, PlusIcon, TrashIcon } from "../../internal/icons.tsx";
import { IconButton } from "./icon-button.tsx";

export function Variants() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton variant="solid" aria-label="Add item">
        <PlusIcon />
      </IconButton>
      <IconButton variant="soft" aria-label="Edit profile">
        <EditIcon />
      </IconButton>
      <IconButton variant="outline" aria-label="Close panel">
        <CloseIcon />
      </IconButton>
      <IconButton variant="ghost" aria-label="Edit profile">
        <EditIcon />
      </IconButton>
    </div>
  );
}

export function Shapes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton shape="square" variant="soft" aria-label="Add item">
        <PlusIcon />
      </IconButton>
      <IconButton shape="round" variant="soft" aria-label="Add item">
        <PlusIcon />
      </IconButton>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton size="sm" variant="outline" aria-label="Edit profile">
        <EditIcon />
      </IconButton>
      <IconButton size="md" variant="outline" aria-label="Edit profile">
        <EditIcon />
      </IconButton>
      <IconButton size="lg" variant="outline" aria-label="Edit profile">
        <EditIcon />
      </IconButton>
    </div>
  );
}

export function States() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <IconButton tone="danger" variant="soft" aria-label="Delete comment">
        <TrashIcon />
      </IconButton>
      <IconButton variant="outline" loading aria-label="Saving">
        <EditIcon />
      </IconButton>
      <IconButton variant="outline" disabled aria-label="Edit profile">
        <EditIcon />
      </IconButton>
    </div>
  );
}
