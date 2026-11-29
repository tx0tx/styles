"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CheckIcon, ChevronRightIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Kbd } from "../kbd/kbd.tsx";

export interface MenuProps {
  /** A MenuTrigger and a MenuContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Whether the rest of the page is inert and scroll-locked while the menu is open.
   * @default true
   */
  modal?: boolean;
}

/** A list of actions that opens from a button. Put a MenuTrigger and a MenuContent inside. */
export function Menu(props: MenuProps) {
  const { children, open, defaultOpen, onOpenChange, modal = true } = useDefaults("Menu", props);
  return (
    <BaseMenu.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      onOpenChange={(next) => onOpenChange?.(next)}
      modal={modal}
    >
      {children}
    </BaseMenu.Root>
  );
}

export interface MenuTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that opens the menu, usually `render={<Button />}`. */
  render?: useRender.RenderProp;
}

/** Opens the menu. Pass a Button through `render` to style it. */
export const MenuTrigger = forwardRef<HTMLButtonElement, MenuTriggerProps>(
  function MenuTrigger(props, ref) {
    return <BaseMenu.Trigger ref={ref} {...(props as object)} />;
  },
);

export interface MenuContentProps extends ComponentPropsWithoutRef<"div"> {
  /** Edge of the trigger the menu appears on. Defaults to below a trigger and beside a submenu trigger. */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /**
   * Alignment against the trigger along the chosen side.
   * @default "start"
   */
  align?: "start" | "center" | "end";
  /**
   * Gap between the trigger and the menu, in pixels.
   * @default 4
   */
  sideOffset?: number;
  /**
   * Element the menu is rendered into. Pass one inside a themed subtree so the menu inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The popup that holds the menu's items. Also the content of a MenuSubmenu. */
export const MenuContent = forwardRef<HTMLDivElement, MenuContentProps>(
  function MenuContent(props, ref) {
    const {
      side,
      align = "start",
      sideOffset = 4,
      container,
      className,
      ...rest
    } = useDefaults("MenuContent", props);
    return (
      <BaseMenu.Portal {...(container ? { container } : {})}>
        <BaseMenu.Positioner
          className="jp-menu__positioner"
          {...(side ? { side } : {})}
          align={align}
          sideOffset={sideOffset}
        >
          <BaseMenu.Popup ref={ref} className={cx("jp-menu", className)} {...rest} />
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    );
  },
);

export interface MenuItemProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * `danger` marks a destructive action such as delete.
   * @default "default"
   */
  tone?: "default" | "danger";
  /** Whether the item ignores interaction and is dimmed. */
  disabled?: boolean;
  /**
   * Whether activating the item closes the menu.
   * @default true
   */
  closeOnClick?: boolean;
  /** Text used for typeahead when the children are not plain text. */
  label?: string;
  /** Replace the rendered element. */
  render?: useRender.RenderProp;
}

/** An action in the menu. Press it, or focus it and press Enter, to run `onClick`. */
export const MenuItem = forwardRef<HTMLDivElement, MenuItemProps>(function MenuItem(
  { tone = "default", className, ...rest },
  ref,
) {
  return (
    <BaseMenu.Item
      ref={ref}
      className={cx("jp-menu__item", className)}
      data-tone={tone}
      {...(rest as object)}
    />
  );
});

export interface MenuLinkItemProps extends ComponentPropsWithoutRef<"a"> {
  /**
   * `danger` marks a destructive destination.
   * @default "default"
   */
  tone?: "default" | "danger";
  /**
   * Whether activating the link closes the menu.
   * @default true
   */
  closeOnClick?: boolean;
  /** Text used for typeahead when the children are not plain text. */
  label?: string;
  /** Replace the rendered `<a>`, e.g. `render={<RouterLink to="/settings" />}`. */
  render?: useRender.RenderProp;
}

/** A navigation entry in the menu. Renders an `<a>` unless `render` swaps in a router link. */
export const MenuLinkItem = forwardRef<HTMLAnchorElement, MenuLinkItemProps>(function MenuLinkItem(
  { tone = "default", className, ...rest },
  ref,
) {
  return (
    <BaseMenu.LinkItem
      ref={ref}
      className={cx("jp-menu__item", className)}
      data-tone={tone}
      {...(rest as object)}
    />
  );
});

export interface MenuGroupProps extends ComponentPropsWithoutRef<"div"> {}

/** Groups related items. Name it with a MenuGroupLabel. */
export const MenuGroup = forwardRef<HTMLDivElement, MenuGroupProps>(function MenuGroup(
  { className, ...rest },
  ref,
) {
  return <BaseMenu.Group ref={ref} className={cx("jp-menu__group", className)} {...rest} />;
});

export interface MenuGroupLabelProps extends ComponentPropsWithoutRef<"div"> {}

/** The visible heading of a MenuGroup or MenuRadioGroup; it also names the group. */
export const MenuGroupLabel = forwardRef<HTMLDivElement, MenuGroupLabelProps>(
  function MenuGroupLabel({ className, ...rest }, ref) {
    return (
      <BaseMenu.GroupLabel ref={ref} className={cx("jp-menu__group-label", className)} {...rest} />
    );
  },
);

export interface MenuSeparatorProps extends ComponentPropsWithoutRef<"div"> {}

/** A rule between sections of items. */
export const MenuSeparator = forwardRef<HTMLDivElement, MenuSeparatorProps>(function MenuSeparator(
  { className, ...rest },
  ref,
) {
  return <BaseMenu.Separator ref={ref} className={cx("jp-menu__separator", className)} {...rest} />;
});

export interface MenuCheckboxItemProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange"> {
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state when the user toggles the item. */
  onCheckedChange?: (checked: boolean) => void;
  /** Whether the item ignores interaction and is dimmed. */
  disabled?: boolean;
  /**
   * Whether toggling the item closes the menu.
   * @default false
   */
  closeOnClick?: boolean;
  /** Text used for typeahead when the children are not plain text. */
  label?: string;
}

/** An item that toggles an on/off setting and shows a check while on. */
export const MenuCheckboxItem = forwardRef<HTMLDivElement, MenuCheckboxItemProps>(
  function MenuCheckboxItem({ onCheckedChange, className, children, ...rest }, ref) {
    return (
      <BaseMenu.CheckboxItem
        ref={ref}
        className={cx("jp-menu__item jp-menu__choice", className)}
        onCheckedChange={(checked) => onCheckedChange?.(checked)}
        {...(rest as object)}
      >
        <BaseMenu.CheckboxItemIndicator className="jp-menu__indicator">
          <CheckIcon />
        </BaseMenu.CheckboxItemIndicator>
        {children}
      </BaseMenu.CheckboxItem>
    );
  },
);

export interface MenuRadioGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange"> {
  /** Controlled value of the selected MenuRadioItem. */
  value?: string;
  /** Initially selected value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value when the user picks an item. */
  onValueChange?: (value: string) => void;
  /** Whether every item in the group ignores interaction. */
  disabled?: boolean;
}

/** Holds MenuRadioItems of which exactly one is selected. */
export const MenuRadioGroup = forwardRef<HTMLDivElement, MenuRadioGroupProps>(
  function MenuRadioGroup({ onValueChange, className, ...rest }, ref) {
    return (
      <BaseMenu.RadioGroup
        ref={ref}
        className={cx("jp-menu__group", className)}
        onValueChange={(value) => onValueChange?.(String(value))}
        {...(rest as object)}
      />
    );
  },
);

export interface MenuRadioItemProps extends ComponentPropsWithoutRef<"div"> {
  /** Value reported to the group's `onValueChange` when this item is picked. */
  value: string;
  /** Whether the item ignores interaction and is dimmed. */
  disabled?: boolean;
  /**
   * Whether picking the item closes the menu.
   * @default false
   */
  closeOnClick?: boolean;
  /** Text used for typeahead when the children are not plain text. */
  label?: string;
}

/** One choice in a MenuRadioGroup; shows a dot while selected. */
export const MenuRadioItem = forwardRef<HTMLDivElement, MenuRadioItemProps>(function MenuRadioItem(
  { value, className, children, ...rest },
  ref,
) {
  return (
    <BaseMenu.RadioItem
      ref={ref}
      value={value}
      className={cx("jp-menu__item jp-menu__choice", className)}
      {...(rest as object)}
    >
      <BaseMenu.RadioItemIndicator className="jp-menu__indicator jp-menu__dot" />
      {children}
    </BaseMenu.RadioItem>
  );
});

export interface MenuSubmenuProps {
  /** A MenuSubmenuTrigger and a MenuContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the submenu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Whether the submenu trigger ignores interaction. */
  disabled?: boolean;
}

/** A nested menu. Put a MenuSubmenuTrigger and a MenuContent inside. */
export function MenuSubmenu({
  children,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
}: MenuSubmenuProps) {
  return (
    <BaseMenu.SubmenuRoot
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(disabled !== undefined ? { disabled } : {})}
      onOpenChange={(next) => onOpenChange?.(next)}
    >
      {children}
    </BaseMenu.SubmenuRoot>
  );
}

export interface MenuSubmenuTriggerProps extends ComponentPropsWithoutRef<"div"> {
  /** Whether the item ignores interaction and is dimmed. */
  disabled?: boolean;
  /** Text used for typeahead when the children are not plain text. */
  label?: string;
}

/** The item that opens a submenu: click it, hover it, or press ArrowRight. */
export const MenuSubmenuTrigger = forwardRef<HTMLDivElement, MenuSubmenuTriggerProps>(
  function MenuSubmenuTrigger({ className, children, ...rest }, ref) {
    return (
      <BaseMenu.SubmenuTrigger
        ref={ref}
        className={cx("jp-menu__item", className)}
        {...(rest as object)}
      >
        {children}
        <ChevronRightIcon className="jp-menu__submenu-icon" />
      </BaseMenu.SubmenuTrigger>
    );
  },
);

export interface MenuShortcutProps extends ComponentPropsWithoutRef<"kbd"> {}

/** A keyboard hint pushed to the end of an item, such as `⌘K`. It does not bind the key. */
export const MenuShortcut = forwardRef<HTMLElement, MenuShortcutProps>(function MenuShortcut(
  { className, ...rest },
  ref,
) {
  return <Kbd ref={ref} className={cx("jp-menu__shortcut", className)} {...rest} />;
});
