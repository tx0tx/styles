"use client";

import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface HoverCardProps {
  /** A HoverCardTrigger and a HoverCardContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the card opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/** A rich preview of a link's destination, shown on hover or focus for sighted users. */
export function HoverCard({ children, open, defaultOpen, onOpenChange }: HoverCardProps) {
  return (
    <BasePreviewCard.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      onOpenChange={(next) => onOpenChange?.(next)}
    >
      {children}
    </BasePreviewCard.Root>
  );
}

export interface HoverCardTriggerProps extends ComponentPropsWithoutRef<"a"> {
  /** Replace the rendered link, e.g. with a router link. */
  render?: useRender.RenderProp;
  /**
   * Milliseconds to wait before the card opens.
   * @default 600
   */
  delay?: number;
  /**
   * Milliseconds to wait before the card closes after the pointer leaves.
   * @default 300
   */
  closeDelay?: number;
}

/** The link the card previews. Renders an `<a>`; it must point to a real destination. */
export const HoverCardTrigger = forwardRef<HTMLAnchorElement, HoverCardTriggerProps>(
  function HoverCardTrigger({ className, ...rest }, ref) {
    return (
      <BasePreviewCard.Trigger
        ref={ref}
        className={cx("jp-hover-card__trigger", className)}
        {...(rest as object)}
      />
    );
  },
);

export interface HoverCardContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Side of the trigger the card appears on. It flips when there is no room.
   * @default "bottom"
   */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /**
   * Alignment along the chosen side.
   * @default "center"
   */
  align?: "start" | "center" | "end";
  /**
   * Distance in pixels between the trigger and the card.
   * @default 8
   */
  sideOffset?: number;
  /**
   * Shows an arrow pointing at the trigger.
   * @default false
   */
  arrow?: boolean;
  /**
   * Element the card is rendered into. Pass one inside a themed subtree so the card inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

const DEFAULT_SIDE_OFFSET = 8;

/** The preview surface. Supplementary only: it is not reachable by keyboard or screen reader. */
export const HoverCardContent = forwardRef<HTMLDivElement, HoverCardContentProps>(
  function HoverCardContent(props, ref) {
    const {
      side = "bottom",
      align = "center",
      sideOffset = DEFAULT_SIDE_OFFSET,
      arrow = false,
      container,
      className,
      children,
      ...rest
    } = useDefaults("HoverCardContent", props);
    return (
      <BasePreviewCard.Portal {...(container ? { container } : {})}>
        <BasePreviewCard.Positioner
          className="jp-hover-card__positioner"
          side={side}
          align={align}
          sideOffset={sideOffset}
        >
          <BasePreviewCard.Popup ref={ref} className={cx("jp-hover-card", className)} {...rest}>
            {arrow ? <BasePreviewCard.Arrow className="jp-hover-card__arrow" /> : null}
            {children}
          </BasePreviewCard.Popup>
        </BasePreviewCard.Positioner>
      </BasePreviewCard.Portal>
    );
  },
);
