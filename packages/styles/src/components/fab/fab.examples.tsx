import { PencilIcon, PlusIcon } from "lucide-react";
import { Fab } from "./fab.tsx";

/**
 * A transformed ancestor becomes the containing block of fixed descendants, so each demo
 * stays inside its own frame instead of attaching to the page.
 */
const frameStyle = {
  position: "relative",
  transform: "translate(0)",
  blockSize: "10rem",
  border: "1px dashed currentColor",
  borderRadius: "0.5rem",
} as const;

export function Corners() {
  return (
    <div style={frameStyle}>
      <Fab
        icon={<PlusIcon size="1em" aria-hidden />}
        label="Add task"
        position="top-start"
        size="md"
      />
      <Fab
        icon={<PlusIcon size="1em" aria-hidden />}
        label="Add task, top end"
        position="top-end"
        size="md"
      />
      <Fab
        icon={<PlusIcon size="1em" aria-hidden />}
        label="Add task, bottom start"
        position="bottom-start"
        size="md"
      />
      <Fab
        icon={<PlusIcon size="1em" aria-hidden />}
        label="Add task, bottom end"
        position="bottom-end"
        size="md"
      />
    </div>
  );
}

export function Extended() {
  return (
    <div style={frameStyle}>
      <Fab icon={<PencilIcon size="1em" aria-hidden />} label="Compose" extended />
    </div>
  );
}

export function InFlow() {
  return (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Fab icon={<PlusIcon size="1em" aria-hidden />} label="New project" position="static" />
      <Fab
        icon={<PencilIcon size="1em" aria-hidden />}
        label="Edit page"
        position="static"
        variant="soft"
        extended
      />
    </div>
  );
}
