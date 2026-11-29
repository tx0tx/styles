"use client";

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import {
  MenuCheckboxItem,
  type MenuCheckboxItemProps,
  MenuGroup,
  MenuGroupLabel,
  type MenuGroupLabelProps,
  type MenuGroupProps,
  MenuItem,
  type MenuItemProps,
  MenuLinkItem,
  type MenuLinkItemProps,
  MenuRadioGroup,
  type MenuRadioGroupProps,
  MenuRadioItem,
  type MenuRadioItemProps,
  MenuSeparator,
  type MenuSeparatorProps,
  MenuShortcut,
  type MenuShortcutProps,
  MenuSubmenu,
  type MenuSubmenuProps,
  MenuSubmenuTrigger,
  type MenuSubmenuTriggerProps,
} from "../menu/menu.tsx";

export interface ContextMenuProps {
  /** A ContextMenuTrigger and a ContextMenuContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Whether the trigger ignores the context-menu gesture, leaving the browser's own menu. */
  disabled?: boolean;
}

/** A menu that opens at the pointer on right-click or long press. Put a trigger and content inside. */
export function ContextMenu(props: ContextMenuProps) {
  const { children, open, defaultOpen, onOpenChange, disabled } = useDefaults("ContextMenu", props);
  return (
    <BaseContextMenu.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(disabled !== undefined ? { disabled } : {})}
      onOpenChange={(next) => onOpenChange?.(next)}
    >
      {children}
    </BaseContextMenu.Root>
  );
}

export interface ContextMenuTriggerProps extends ComponentPropsWithoutRef<"div"> {}

/** The area that opens the menu on right-click or long press. Give it a visible extent. */
export const ContextMenuTrigger = forwardRef<HTMLDivElement, ContextMenuTriggerProps>(
  function ContextMenuTrigger({ className, ...rest }, ref) {
    return (
      <BaseContextMenu.Trigger
        ref={ref}
        className={cx("jp-context-menu__trigger", className)}
        {...rest}
      />
    );
  },
);

export interface ContextMenuContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Element the menu is rendered into. Pass one inside a themed subtree so the menu inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The popup that holds the menu's items, placed at the pointer. Also the content of a submenu. */
export const ContextMenuContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(
  function ContextMenuContent(props, ref) {
    const { container, className, ...rest } = useDefaults("ContextMenuContent", props);
    return (
      <BaseContextMenu.Portal {...(container ? { container } : {})}>
        <BaseContextMenu.Positioner className="jp-menu__positioner">
          <BaseContextMenu.Popup ref={ref} className={cx("jp-menu", className)} {...rest} />
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    );
  },
);

export interface ContextMenuItemProps extends MenuItemProps {}

/** An action in the menu. The same part as MenuItem. */
export const ContextMenuItem = MenuItem;

export interface ContextMenuLinkItemProps extends MenuLinkItemProps {}

/** A navigation entry in the menu. The same part as MenuLinkItem. */
export const ContextMenuLinkItem = MenuLinkItem;

export interface ContextMenuGroupProps extends MenuGroupProps {}

/** Groups related items. The same part as MenuGroup. */
export const ContextMenuGroup = MenuGroup;

export interface ContextMenuGroupLabelProps extends MenuGroupLabelProps {}

/** The heading of a group. The same part as MenuGroupLabel. */
export const ContextMenuGroupLabel = MenuGroupLabel;

export interface ContextMenuSeparatorProps extends MenuSeparatorProps {}

/** A rule between sections of items. The same part as MenuSeparator. */
export const ContextMenuSeparator = MenuSeparator;

export interface ContextMenuCheckboxItemProps extends MenuCheckboxItemProps {}

/** An item that toggles a setting. The same part as MenuCheckboxItem. */
export const ContextMenuCheckboxItem = MenuCheckboxItem;

export interface ContextMenuRadioGroupProps extends MenuRadioGroupProps {}

/** Holds radio items of which one is selected. The same part as MenuRadioGroup. */
export const ContextMenuRadioGroup = MenuRadioGroup;

export interface ContextMenuRadioItemProps extends MenuRadioItemProps {}

/** One choice in a radio group. The same part as MenuRadioItem. */
export const ContextMenuRadioItem = MenuRadioItem;

export interface ContextMenuSubmenuProps extends MenuSubmenuProps {}

/** A nested menu. The same part as MenuSubmenu; its content is a ContextMenuContent. */
export const ContextMenuSubmenu = MenuSubmenu;

export interface ContextMenuSubmenuTriggerProps extends MenuSubmenuTriggerProps {}

/** The item that opens a submenu. The same part as MenuSubmenuTrigger. */
export const ContextMenuSubmenuTrigger = MenuSubmenuTrigger;

export interface ContextMenuShortcutProps extends MenuShortcutProps {}

/** A keyboard hint at the end of an item. The same part as MenuShortcut. */
export const ContextMenuShortcut = MenuShortcut;
