import { useState } from "react";
import { Button } from "../button/button.tsx";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuTrigger,
} from "./menu.tsx";

export function Actions() {
  return (
    <Menu>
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

export function ViewOptions() {
  const [showGrid, setShowGrid] = useState(true);
  const [density, setDensity] = useState("comfortable");
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>View</MenuTrigger>
      <MenuContent>
        <MenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
          Show gridlines
        </MenuCheckboxItem>
        <MenuSeparator />
        <MenuRadioGroup value={density} onValueChange={setDensity}>
          <MenuGroupLabel>Density</MenuGroupLabel>
          <MenuRadioItem value="compact">Compact</MenuRadioItem>
          <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
          <MenuRadioItem value="spacious">Spacious</MenuRadioItem>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}

export function WithSubmenu() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>Share</MenuTrigger>
      <MenuContent>
        <MenuItem>Copy link</MenuItem>
        <MenuSubmenu>
          <MenuSubmenuTrigger>Send to</MenuSubmenuTrigger>
          <MenuContent>
            <MenuItem>Email</MenuItem>
            <MenuItem>Slack channel</MenuItem>
            <MenuItem>Teammate</MenuItem>
          </MenuContent>
        </MenuSubmenu>
        <MenuSeparator />
        <MenuItem>Manage access</MenuItem>
      </MenuContent>
    </Menu>
  );
}

export function AccountLinks() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" />}>Account</MenuTrigger>
      <MenuContent align="end">
        <MenuGroup>
          <MenuGroupLabel>Signed in as dana@example.com</MenuGroupLabel>
          <MenuLinkItem href="/settings/profile">Profile</MenuLinkItem>
          <MenuLinkItem href="/settings/billing">Billing</MenuLinkItem>
          <MenuLinkItem href="/docs" render={<a href="/docs" target="_blank" rel="noreferrer" />}>
            Documentation
          </MenuLinkItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem tone="danger">Sign out</MenuItem>
      </MenuContent>
    </Menu>
  );
}
