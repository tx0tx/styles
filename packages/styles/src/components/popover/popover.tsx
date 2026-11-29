"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CloseIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface PopoverProps {
  /** A PopoverTrigger and a PopoverContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the popover opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Whether the rest of the page is inert while the popover is open. `"trap-focus"` keeps focus
   * inside without blocking pointer interaction with the page.
   * @default false
   */
  modal?: boolean | "trap-focus";
}

/** A floating panel anchored to its trigger, for content that is too rich for a tooltip. */
export function Popover({
  children,
  open,
  defaultOpen,
  onOpenChange,
  modal = false,
}: PopoverProps) {
  return (
    <BasePopover.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      onOpenChange={(next) => onOpenChange?.(next)}
      modal={modal}
    >
      {children}
    </BasePopover.Root>
  );
}

export interface PopoverTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that toggles the popover, usually `render={<Button />}`. */
  render?: useRender.RenderProp;
  /**
   * Also opens the popover when the trigger is hovered. Keyboard and touch users still open it
   * with a press, so the content stays reachable.
   * @default false
   */
  openOnHover?: boolean;
  /**
   * Milliseconds to wait before opening on hover. Only applies with `openOnHover`.
   * @default 300
   */
  delay?: number;
  /**
   * Milliseconds to wait before closing after the pointer leaves. Only applies with `openOnHover`.
   * @default 0
   */
  closeDelay?: number;
}

/** Toggles the popover. Pass a Button through `render` to style it. */
export const PopoverTrigger = forwardRef<HTMLButtonElement, PopoverTriggerProps>(
  function PopoverTrigger(props, ref) {
    return <BasePopover.Trigger ref={ref} {...(props as object)} />;
  },
);

export interface PopoverContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Side of the trigger the popover opens on. It flips when there is no room.
   * @default "bottom"
   */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /**
   * Alignment along the chosen side.
   * @default "center"
   */
  align?: "start" | "center" | "end";
  /**
   * Distance in pixels between the trigger and the popover.
   * @default 8
   */
  sideOffset?: number;
  /**
   * Shift in pixels along the alignment axis.
   * @default 0
   */
  alignOffset?: number;
  /**
   * Shows an arrow pointing at the trigger.
   * @default false
   */
  arrow?: boolean;
  /**
   * Element the popover is rendered into. Pass one inside a themed subtree so the popover inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

const DEFAULT_SIDE_OFFSET = 8;

/** The floating panel. Put PopoverTitle, PopoverDescription and any controls inside. */
export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(props, ref) {
    const {
      side = "bottom",
      align = "center",
      sideOffset = DEFAULT_SIDE_OFFSET,
      alignOffset = 0,
      arrow = false,
      container,
      className,
      children,
      ...rest
    } = useDefaults("PopoverContent", props);
    return (
      <BasePopover.Portal {...(container ? { container } : {})}>
        <BasePopover.Positioner
          className="jp-popover__positioner"
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
        >
          <BasePopover.Popup ref={ref} className={cx("jp-popover", className)} {...rest}>
            {arrow ? <BasePopover.Arrow className="jp-popover__arrow" /> : null}
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    );
  },
);

export interface PopoverTitleProps extends ComponentPropsWithoutRef<"h2"> {}

/** Names the popover; it labels the dialog for assistive technology. */
export const PopoverTitle = forwardRef<HTMLHeadingElement, PopoverTitleProps>(function PopoverTitle(
  { className, ...rest },
  ref,
) {
  return <BasePopover.Title ref={ref} className={cx("jp-popover__title", className)} {...rest} />;
});

export interface PopoverDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/** Supporting text under the title. */
export const PopoverDescription = forwardRef<HTMLParagraphElement, PopoverDescriptionProps>(
  function PopoverDescription({ className, ...rest }, ref) {
    return (
      <BasePopover.Description
        ref={ref}
        className={cx("jp-popover__description", className)}
        {...rest}
      />
    );
  },
);

export interface PopoverCloseProps extends ComponentPropsWithoutRef<"button"> {
  /**
   * Replaces the default icon button, e.g. `render={<Button variant="ghost" />}` with text children.
   */
  render?: useRender.RenderProp;
  /**
   * Accessible name of the default icon button. Translate it with the rest of the UI.
   * @default "Close"
   */
  label?: string;
}

/** Closes the popover. Without children it shows a corner close icon. */
export const PopoverClose = forwardRef<HTMLButtonElement, PopoverCloseProps>(function PopoverClose(
  { label = "Close", className, children, ...rest },
  ref,
) {
  const iconOnly = children === undefined;
  return (
    <BasePopover.Close
      ref={ref}
      className={cx(iconOnly && "jp-popover__close", className)}
      {...(iconOnly ? { "aria-label": label } : {})}
      {...(rest as object)}
    >
      {iconOnly ? <CloseIcon /> : children}
    </BasePopover.Close>
  );
});
