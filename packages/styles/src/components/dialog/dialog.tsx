"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CloseIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface DialogProps {
  /** A DialogTrigger and a DialogContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Whether the rest of the page is inert while the dialog is open.
   * @default true
   */
  modal?: boolean;
}

/** A window over the page that asks for a decision or a short task. */
export function Dialog({ children, open, defaultOpen, onOpenChange, modal = true }: DialogProps) {
  return (
    <BaseDialog.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      onOpenChange={(next) => onOpenChange?.(next)}
      modal={modal}
    >
      {children}
    </BaseDialog.Root>
  );
}

export interface DialogTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that opens the dialog, usually `render={<Button />}`. */
  render?: useRender.RenderProp;
}

/** Opens the dialog. Pass a Button through `render` to style it. */
export const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger(props, ref) {
    return <BaseDialog.Trigger ref={ref} {...(props as object)} />;
  },
);

export interface DialogContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Maximum width.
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
   * Element the dialog is rendered into. Pass one inside a themed subtree so the dialog inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The dialog window, with its backdrop. Put DialogHeader, DialogBody and DialogFooter inside. */
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent(props, ref) {
    const {
      size = "md",
      showClose = true,
      closeLabel = "Close",
      container,
      className,
      children,
      ...rest
    } = useDefaults("DialogContent", props);
    return (
      <BaseDialog.Portal {...(container ? { container } : {})}>
        <BaseDialog.Backdrop className="jp-dialog__backdrop" />
        <BaseDialog.Viewport className="jp-dialog__viewport">
          <BaseDialog.Popup
            ref={ref}
            className={cx("jp-dialog", className)}
            data-size={size}
            {...rest}
          >
            {children}
            {showClose ? (
              <BaseDialog.Close className="jp-dialog__close" aria-label={closeLabel}>
                <CloseIcon />
              </BaseDialog.Close>
            ) : null}
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    );
  },
);

export interface DialogHeaderProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the title and description. */
export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(function DialogHeader(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-dialog__header", className)} {...rest} />;
});

export interface DialogTitleProps extends ComponentPropsWithoutRef<"h2"> {}

/** Names the dialog for assistive technology. Required. */
export const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(function DialogTitle(
  { className, ...rest },
  ref,
) {
  return <BaseDialog.Title ref={ref} className={cx("jp-dialog__title", className)} {...rest} />;
});

export interface DialogDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/** Explains the dialog's purpose; announced when it opens. */
export const DialogDescription = forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  function DialogDescription({ className, ...rest }, ref) {
    return (
      <BaseDialog.Description
        ref={ref}
        className={cx("jp-dialog__description", className)}
        {...rest}
      />
    );
  },
);

export interface DialogBodyProps extends ComponentPropsWithoutRef<"div"> {}

/** Scrollable main content. */
export const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(function DialogBody(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-dialog__body", className)} {...rest} />;
});

export interface DialogFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the dialog's actions, primary action last. */
export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(function DialogFooter(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-dialog__footer", className)} {...rest} />;
});

export interface DialogCloseProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that closes the dialog, usually `render={<Button variant="ghost" />}`. */
  render?: useRender.RenderProp;
}

/** Closes the dialog. Pass a Button through `render` to style it. */
export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose(props, ref) {
    return <BaseDialog.Close ref={ref} {...(props as object)} />;
  },
);
