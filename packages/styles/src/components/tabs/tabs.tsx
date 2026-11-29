"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface TabsProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** Controlled value of the active tab. */
  value?: string;
  /** Initially active tab when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value when the user changes tab. */
  onValueChange?: (value: string) => void;
  /**
   * `underline` suits page sections; `pills` suits filters and compact toolbars.
   * @default "underline"
   */
  variant?: "underline" | "pills";
  /**
   * Layout direction. Arrow keys follow it.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
}

/** Switches between views of related content without leaving the page. */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(props, ref) {
  const {
    value,
    defaultValue,
    onValueChange,
    variant = "underline",
    orientation = "horizontal",
    className,
    ...rest
  } = useDefaults("Tabs", props);
  return (
    <BaseTabs.Root
      ref={ref}
      className={cx("jp-tabs", className)}
      data-variant={variant}
      orientation={orientation}
      {...(value !== undefined ? { value } : {})}
      {...(defaultValue !== undefined ? { defaultValue } : {})}
      onValueChange={(next) => onValueChange?.(String(next))}
      {...rest}
    />
  );
});

export interface TabsListProps extends ComponentPropsWithoutRef<"div"> {
  /** The Tab elements. */
  children?: ReactNode;
}

/** Holds the tabs. Give it an `aria-label` describing what the tabs switch between. */
export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, children, ...rest },
  ref,
) {
  return (
    <BaseTabs.List ref={ref} className={cx("jp-tabs__list", className)} {...rest}>
      {children}
      <BaseTabs.Indicator className="jp-tabs__indicator" />
    </BaseTabs.List>
  );
});

export interface TabProps extends Omit<ComponentPropsWithoutRef<"button">, "value"> {
  /** Matches the `value` of the panel this tab shows. */
  value: string;
  /**
   * Prevents selecting this tab.
   * @default false
   */
  disabled?: boolean;
}

/** One tab. Its `value` links it to a `TabsPanel`. */
export const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab(
  { className, ...rest },
  ref,
) {
  return <BaseTabs.Tab ref={ref as never} className={cx("jp-tabs__tab", className)} {...rest} />;
});

export interface TabsPanelProps extends ComponentPropsWithoutRef<"div"> {
  /** Matches the `value` of the tab that shows this panel. */
  value: string;
  /**
   * Keep the panel in the DOM while hidden, to preserve its state.
   * @default false
   */
  keepMounted?: boolean;
}

/** The content shown for one tab. */
export const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(function TabsPanel(
  { className, ...rest },
  ref,
) {
  return <BaseTabs.Panel ref={ref} className={cx("jp-tabs__panel", className)} {...rest} />;
});
