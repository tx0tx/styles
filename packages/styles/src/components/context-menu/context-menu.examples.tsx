import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSubmenu,
  ContextMenuSubmenuTrigger,
  ContextMenuTrigger,
} from "./context-menu.tsx";

const regionStyle = {
  display: "grid",
  placeItems: "center",
  minHeight: "8rem",
  border: "var(--jp-border-width) dashed var(--jp-color-border-strong)",
  borderRadius: "var(--jp-radius-md)",
  color: "var(--jp-color-fg-muted)",
};

export function FileRow() {
  return (
    <ContextMenu>
      <ContextMenuTrigger style={regionStyle}>Right-click quarterly-report.pdf</ContextMenuTrigger>
      <ContextMenuContent aria-label="File actions">
        <ContextMenuItem>
          Open
          <ContextMenuShortcut>↵</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>Rename</ContextMenuItem>
        <ContextMenuItem>Download</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem tone="danger">Move to trash</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function CanvasOptions() {
  const [snap, setSnap] = useState(true);
  const [zoom, setZoom] = useState("fit");
  return (
    <ContextMenu>
      <ContextMenuTrigger style={regionStyle}>Right-click the canvas</ContextMenuTrigger>
      <ContextMenuContent aria-label="Canvas options">
        <ContextMenuCheckboxItem checked={snap} onCheckedChange={setSnap}>
          Snap to grid
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
          <ContextMenuGroupLabel>Zoom</ContextMenuGroupLabel>
          <ContextMenuRadioItem value="fit">Fit to screen</ContextMenuRadioItem>
          <ContextMenuRadioItem value="actual">Actual size</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function WithSubmenu() {
  return (
    <ContextMenu>
      <ContextMenuTrigger style={regionStyle}>Right-click this message</ContextMenuTrigger>
      <ContextMenuContent aria-label="Message actions">
        <ContextMenuItem>Reply</ContextMenuItem>
        <ContextMenuSubmenu>
          <ContextMenuSubmenuTrigger>Forward to</ContextMenuSubmenuTrigger>
          <ContextMenuContent aria-label="Forward to">
            <ContextMenuItem>Design team</ContextMenuItem>
            <ContextMenuItem>Support inbox</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuSubmenu>
        <ContextMenuItem>Pin message</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
