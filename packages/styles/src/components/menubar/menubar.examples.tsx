import { useState } from "react";
import {
  MenuCheckboxItem,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSubmenu,
  MenuSubmenuTrigger,
} from "../menu/menu.tsx";
import { Menubar, MenubarContent, MenubarMenu, MenubarTrigger } from "./menubar.tsx";

export function EditorBar() {
  return (
    <Menubar aria-label="Editor">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenuItem>
            New document
            <MenuShortcut>⌘N</MenuShortcut>
          </MenuItem>
          <MenuItem>
            Open…
            <MenuShortcut>⌘O</MenuShortcut>
          </MenuItem>
          <MenuSeparator />
          <MenuSubmenu>
            <MenuSubmenuTrigger>Export as</MenuSubmenuTrigger>
            <MenubarContent>
              <MenuItem>PDF</MenuItem>
              <MenuItem>HTML</MenuItem>
              <MenuItem>Markdown</MenuItem>
            </MenubarContent>
          </MenuSubmenu>
          <MenuSeparator />
          <MenuItem tone="danger">Close window</MenuItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenuItem>
            Undo
            <MenuShortcut>⌘Z</MenuShortcut>
          </MenuItem>
          <MenuItem>
            Redo
            <MenuShortcut>⇧⌘Z</MenuShortcut>
          </MenuItem>
          <MenuSeparator />
          <MenuItem>Find…</MenuItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Help</MenubarTrigger>
        <MenubarContent>
          <MenuItem>Keyboard shortcuts</MenuItem>
          <MenuItem>Release notes</MenuItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

export function ViewBar() {
  const [minimap, setMinimap] = useState(true);
  const [wrap, setWrap] = useState("soft");
  return (
    <Menubar aria-label="Viewer">
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenuCheckboxItem checked={minimap} onCheckedChange={setMinimap}>
            Show minimap
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup value={wrap} onValueChange={setWrap}>
            <MenuGroupLabel>Line wrapping</MenuGroupLabel>
            <MenuRadioItem value="off">Off</MenuRadioItem>
            <MenuRadioItem value="soft">Soft wrap</MenuRadioItem>
          </MenuRadioGroup>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Window</MenubarTrigger>
        <MenubarContent>
          <MenuItem>Minimize</MenuItem>
          <MenuItem>Zoom</MenuItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
