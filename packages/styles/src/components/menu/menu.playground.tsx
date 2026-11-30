import { Button } from "../button/button.tsx";
import {
  Menu,
  MenuContent,
  MenuItem,
  type MenuProps,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger,
} from "./menu.tsx";

export function Playground(props: MenuProps) {
  return (
    <Menu {...props}>
      <MenuTrigger render={<Button variant="outline" />}>Document actions</MenuTrigger>
      <MenuContent>
        <MenuItem>
          Rename
          <MenuShortcut>F2</MenuShortcut>
        </MenuItem>
        <MenuItem>
          Duplicate
          <MenuShortcut>⌘D</MenuShortcut>
        </MenuItem>
        <MenuItem disabled>Move to folder</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger">
          Delete
          <MenuShortcut>⌫</MenuShortcut>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
