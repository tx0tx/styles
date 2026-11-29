"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Menu, MenuContent, type MenuContentProps, type MenuProps } from "../menu/menu.tsx";

export interface MenubarProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Whether the rest of the page is inert while a menu is open.
   * @default true
   */
  modal?: boolean;
  /** Whether every menu in the bar ignores interaction. */
  disabled?: boolean;
  /**
   * Whether ArrowRight on the last menu wraps to the first.
   * @default true
   */
  loopFocus?: boolean;
}

/** A horizontal bar of menus, like the File and Edit bar of a desktop app. Name it with `aria-label`. */
export const Menubar = forwardRef<HTMLDivElement, MenubarProps>(function Menubar(props, ref) {
  const { className, ...rest } = useDefaults("Menubar", props);
  return <BaseMenubar ref={ref} className={cx("jp-menubar", className)} {...rest} />;
});

export interface MenubarMenuProps extends MenuProps {}

/** One menu in the bar. Put a MenubarTrigger and a MenubarContent inside. */
export const MenubarMenu = Menu;

export interface MenubarTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** Replace the rendered `<button>`. */
  render?: useRender.RenderProp;
}

/** The bar entry that opens a menu, such as File. */
export const MenubarTrigger = forwardRef<HTMLButtonElement, MenubarTriggerProps>(
  function MenubarTrigger({ className, ...rest }, ref) {
    return (
      <BaseMenu.Trigger
        ref={ref}
        className={cx("jp-menubar__trigger", className)}
        {...(rest as object)}
      />
    );
  },
);

export interface MenubarContentProps extends MenuContentProps {}

/** The popup of a menu. The same part as MenuContent; fill it with the item parts from Menu. */
export const MenubarContent = MenuContent;
