"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import type { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type ReactNode,
  useContext,
  useMemo,
} from "react";
import { cx } from "../../internal/cx.ts";
import { CloseIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

type DrawerSide = "start" | "end" | "top" | "bottom";
type DrawerModal = boolean | "trap-focus";
type SwipeDirection = "up" | "down" | "left" | "right";

interface DrawerContextValue {
  side: DrawerSide;
  modal: DrawerModal;
  swipeDirection: SwipeDirection;
}

const DrawerContext = createContext<DrawerContextValue>({
  side: "end",
  modal: true,
  swipeDirection: "right",
});

/** The swipe that dismisses a drawer is toward the edge it sits on. */
function swipeDirectionFor(side: DrawerSide, rtl: boolean): SwipeDirection {
  if (side === "top") return "up";
  if (side === "bottom") return "down";
  return (side === "start") === rtl ? "right" : "left";
}

export interface DrawerProps {
  /** A DrawerTrigger and a DrawerContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the drawer opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Edge the drawer slides in from. `start` and `end` follow the reading direction.
   * @default "end"
   */
  side?: DrawerSide;
  /**
   * Whether the rest of the page is inert while the drawer is open. `false` leaves the page
   * interactive and shows no backdrop; `"trap-focus"` keeps focus inside without a backdrop.
   * @default true
   */
  modal?: DrawerModal;
}

/** A panel that slides in from an edge of the screen and can be swiped away. */
export function Drawer({
  children,
  open,
  defaultOpen,
  onOpenChange,
  side = "end",
  modal = true,
}: DrawerProps) {
  const swipeDirection = swipeDirectionFor(side, useDirection() === "rtl");
  const context = useMemo(() => ({ side, modal, swipeDirection }), [side, modal, swipeDirection]);
  return (
    <DrawerContext.Provider value={context}>
      <BaseDrawer.Root
        {...(open !== undefined ? { open } : {})}
        {...(defaultOpen !== undefined ? { defaultOpen } : {})}
        onOpenChange={(next) => onOpenChange?.(next)}
        swipeDirection={swipeDirection}
        modal={modal}
      >
        {children}
      </BaseDrawer.Root>
    </DrawerContext.Provider>
  );
}

export interface DrawerTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that opens the drawer, usually `render={<Button />}`. */
  render?: useRender.RenderProp;
}

/** Opens the drawer. Pass a Button through `render` to style it. */
export const DrawerTrigger = forwardRef<HTMLButtonElement, DrawerTriggerProps>(
  function DrawerTrigger(props, ref) {
    return <BaseDrawer.Trigger ref={ref} {...(props as object)} />;
  },
);

export interface DrawerContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Extent across the screen: width for `start` and `end`, height for `top` and `bottom`.
   * @default "md"
   */
  size?: "sm" | "md" | "lg" | "full";
  /**
   * Shows a close button in the top corner.
   * @default true
   */
  showClose?: boolean;
  /**
   * Accessible name of the close button. Translate it with the rest of the UI.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Element the drawer is rendered into. Pass one inside a themed subtree so the drawer inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The drawer panel, with its backdrop when modal. Put DrawerHeader, DrawerBody and DrawerFooter inside. */
export const DrawerContent = forwardRef<HTMLDivElement, DrawerContentProps>(
  function DrawerContent(props, ref) {
    const {
      size = "md",
      showClose = true,
      closeLabel = "Close",
      container,
      className,
      children,
      ...rest
    } = useDefaults("DrawerContent", props);
    const { side, modal, swipeDirection } = useContext(DrawerContext);
    return (
      <BaseDrawer.Portal {...(container ? { container } : {})}>
        {modal === true ? <BaseDrawer.Backdrop className="jp-drawer__backdrop" /> : null}
        <BaseDrawer.Viewport
          className="jp-drawer__viewport"
          data-edge={swipeDirection}
          data-modal={modal === true ? "" : undefined}
        >
          <BaseDrawer.Popup
            ref={ref}
            className={cx("jp-drawer", className)}
            data-side={side}
            data-size={size}
            {...rest}
          >
            <BaseDrawer.Content className="jp-drawer__content">
              {children}
              {showClose ? (
                <BaseDrawer.Close className="jp-drawer__close" aria-label={closeLabel}>
                  <CloseIcon />
                </BaseDrawer.Close>
              ) : null}
            </BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    );
  },
);

export interface DrawerHeaderProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the title and description. */
export const DrawerHeader = forwardRef<HTMLDivElement, DrawerHeaderProps>(function DrawerHeader(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-drawer__header", className)} {...rest} />;
});

export interface DrawerTitleProps extends ComponentPropsWithoutRef<"h2"> {}

/** Names the drawer for assistive technology. Required. */
export const DrawerTitle = forwardRef<HTMLHeadingElement, DrawerTitleProps>(function DrawerTitle(
  { className, ...rest },
  ref,
) {
  return <BaseDrawer.Title ref={ref} className={cx("jp-drawer__title", className)} {...rest} />;
});

export interface DrawerDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/** Explains the drawer's purpose. */
export const DrawerDescription = forwardRef<HTMLParagraphElement, DrawerDescriptionProps>(
  function DrawerDescription({ className, ...rest }, ref) {
    return (
      <BaseDrawer.Description
        ref={ref}
        className={cx("jp-drawer__description", className)}
        {...rest}
      />
    );
  },
);

export interface DrawerBodyProps extends ComponentPropsWithoutRef<"div"> {}

/** Scrollable main content. */
export const DrawerBody = forwardRef<HTMLDivElement, DrawerBodyProps>(function DrawerBody(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-drawer__body", className)} {...rest} />;
});

export interface DrawerFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the drawer's actions, primary action last. */
export const DrawerFooter = forwardRef<HTMLDivElement, DrawerFooterProps>(function DrawerFooter(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-drawer__footer", className)} {...rest} />;
});

export interface DrawerCloseProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that closes the drawer, usually `render={<Button variant="ghost" />}`. */
  render?: useRender.RenderProp;
}

/** Closes the drawer. Pass a Button through `render` to style it. */
export const DrawerClose = forwardRef<HTMLButtonElement, DrawerCloseProps>(
  function DrawerClose(props, ref) {
    return <BaseDrawer.Close ref={ref} {...(props as object)} />;
  },
);
