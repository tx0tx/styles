"use client";

import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import type { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type ReactNode,
  useContext,
} from "react";
import { cx } from "../../internal/cx.ts";
import { CloseIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

const SnapPointsContext = createContext(false);

export interface SheetProps {
  /** A SheetTrigger and a SheetContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the sheet opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Heights the sheet can rest at, smallest first: fractions of the viewport (`0.5`), pixels
   * (`320`) or `px`/`rem` strings (`"20rem"`). Without them the sheet is as tall as its content.
   */
  snapPoints?: Array<number | string>;
  /** Controlled snap point. Use with `snapPoints` and `onSnapPointChange`. */
  snapPoint?: number | string | null;
  /** Snap point the sheet opens at when uncontrolled. Defaults to the first of `snapPoints`. */
  defaultSnapPoint?: number | string | null;
  /** Called when a drag or flick settles on another snap point. */
  onSnapPointChange?: (snapPoint: number | string | null) => void;
}

/** A bottom sheet for small screens: a draggable panel that rests at one or more heights. */
export function Sheet({
  children,
  open,
  defaultOpen,
  onOpenChange,
  snapPoints,
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
}: SheetProps) {
  return (
    <SnapPointsContext.Provider value={snapPoints !== undefined}>
      <BaseDrawer.Root
        swipeDirection="down"
        {...(open !== undefined ? { open } : {})}
        {...(defaultOpen !== undefined ? { defaultOpen } : {})}
        onOpenChange={(next) => onOpenChange?.(next)}
        {...(snapPoints !== undefined ? { snapPoints } : {})}
        {...(snapPoint !== undefined ? { snapPoint } : {})}
        {...(defaultSnapPoint !== undefined ? { defaultSnapPoint } : {})}
        onSnapPointChange={(next) => onSnapPointChange?.(next)}
      >
        {children}
      </BaseDrawer.Root>
    </SnapPointsContext.Provider>
  );
}

export interface SheetTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that opens the sheet, usually `render={<Button />}`. */
  render?: useRender.RenderProp;
}

/** Opens the sheet. Pass a Button through `render` to style it. */
export const SheetTrigger = forwardRef<HTMLButtonElement, SheetTriggerProps>(
  function SheetTrigger(props, ref) {
    return <BaseDrawer.Trigger ref={ref} {...(props as object)} />;
  },
);

export interface SheetContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Shows a close button in the top corner. The sheet can always be dismissed by dragging it
   * down, by Escape and by a click on the backdrop.
   * @default false
   */
  showClose?: boolean;
  /**
   * Accessible name of the close button. Translate it with the rest of the UI.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Element the sheet is rendered into. Pass one inside a themed subtree so the sheet inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The sheet panel with its drag handle and backdrop. Put SheetHeader, SheetBody and SheetFooter inside. */
export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(
  function SheetContent(props, ref) {
    const {
      showClose = false,
      closeLabel = "Close",
      container,
      className,
      children,
      ...rest
    } = useDefaults("SheetContent", props);
    const snapped = useContext(SnapPointsContext);
    return (
      <BaseDrawer.Portal {...(container ? { container } : {})}>
        <BaseDrawer.Backdrop className="jp-sheet__backdrop" />
        <BaseDrawer.Viewport className="jp-sheet__viewport">
          <BaseDrawer.Popup
            ref={ref}
            className={cx("jp-sheet", className)}
            data-snap={snapped ? "" : undefined}
            {...rest}
          >
            <div className="jp-sheet__grabber" aria-hidden="true">
              <span className="jp-sheet__handle" />
            </div>
            <BaseDrawer.Content className="jp-sheet__content">
              {children}
              {showClose ? (
                <BaseDrawer.Close className="jp-sheet__close" aria-label={closeLabel}>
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

export interface SheetHeaderProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the title and description. */
export const SheetHeader = forwardRef<HTMLDivElement, SheetHeaderProps>(function SheetHeader(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-sheet__header", className)} {...rest} />;
});

export interface SheetTitleProps extends ComponentPropsWithoutRef<"h2"> {}

/** Names the sheet for assistive technology. Required. */
export const SheetTitle = forwardRef<HTMLHeadingElement, SheetTitleProps>(function SheetTitle(
  { className, ...rest },
  ref,
) {
  return <BaseDrawer.Title ref={ref} className={cx("jp-sheet__title", className)} {...rest} />;
});

export interface SheetDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/** Explains the sheet's purpose. */
export const SheetDescription = forwardRef<HTMLParagraphElement, SheetDescriptionProps>(
  function SheetDescription({ className, ...rest }, ref) {
    return (
      <BaseDrawer.Description
        ref={ref}
        className={cx("jp-sheet__description", className)}
        {...rest}
      />
    );
  },
);

export interface SheetBodyProps extends ComponentPropsWithoutRef<"div"> {}

/** Scrollable main content. */
export const SheetBody = forwardRef<HTMLDivElement, SheetBodyProps>(function SheetBody(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-sheet__body", className)} {...rest} />;
});

export interface SheetFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the sheet's actions, primary action last. */
export const SheetFooter = forwardRef<HTMLDivElement, SheetFooterProps>(function SheetFooter(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-sheet__footer", className)} {...rest} />;
});

export interface SheetCloseProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that closes the sheet, usually `render={<Button variant="ghost" />}`. */
  render?: useRender.RenderProp;
}

/** Closes the sheet. Pass a Button through `render` to style it. */
export const SheetClose = forwardRef<HTMLButtonElement, SheetCloseProps>(
  function SheetClose(props, ref) {
    return <BaseDrawer.Close ref={ref} {...(props as object)} />;
  },
);
