"use client";

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";

export interface AlertDialogProps {
  /** An AlertDialogTrigger and an AlertDialogContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the alert dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/** A modal confirmation that must be answered; a click outside does not dismiss it. */
export function AlertDialog({ children, open, defaultOpen, onOpenChange }: AlertDialogProps) {
  return (
    <BaseAlertDialog.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      onOpenChange={(next) => onOpenChange?.(next)}
    >
      {children}
    </BaseAlertDialog.Root>
  );
}

export interface AlertDialogTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** The element that opens the alert dialog, usually `render={<Button />}`. */
  render?: useRender.RenderProp;
}

/** Opens the alert dialog. Pass a Button through `render` to style it. */
export const AlertDialogTrigger = forwardRef<HTMLButtonElement, AlertDialogTriggerProps>(
  function AlertDialogTrigger(props, ref) {
    return <BaseAlertDialog.Trigger ref={ref} {...(props as object)} />;
  },
);

export interface AlertDialogContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Maximum width.
   * @default "sm"
   */
  size?: "sm" | "md";
  /**
   * Element the alert dialog is rendered into. Pass one inside a themed subtree so it inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The alert dialog window, with its backdrop. It has no close button: the user answers it. */
export const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(
  function AlertDialogContent(props, ref) {
    const {
      size = "sm",
      container,
      className,
      children,
      ...rest
    } = useDefaults("AlertDialogContent", props);
    return (
      <BaseAlertDialog.Portal {...(container ? { container } : {})}>
        <BaseAlertDialog.Backdrop className="jp-alert-dialog__backdrop" />
        <BaseAlertDialog.Viewport className="jp-alert-dialog__viewport">
          <BaseAlertDialog.Popup
            ref={ref}
            className={cx("jp-alert-dialog", className)}
            data-size={size}
            {...rest}
          >
            {children}
          </BaseAlertDialog.Popup>
        </BaseAlertDialog.Viewport>
      </BaseAlertDialog.Portal>
    );
  },
);

export interface AlertDialogHeaderProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the title and description. */
export const AlertDialogHeader = forwardRef<HTMLDivElement, AlertDialogHeaderProps>(
  function AlertDialogHeader({ className, ...rest }, ref) {
    return <div ref={ref} className={cx("jp-alert-dialog__header", className)} {...rest} />;
  },
);

export interface AlertDialogTitleProps extends ComponentPropsWithoutRef<"h2"> {}

/** Names the alert dialog for assistive technology. Required. */
export const AlertDialogTitle = forwardRef<HTMLHeadingElement, AlertDialogTitleProps>(
  function AlertDialogTitle({ className, ...rest }, ref) {
    return (
      <BaseAlertDialog.Title
        ref={ref}
        className={cx("jp-alert-dialog__title", className)}
        {...rest}
      />
    );
  },
);

export interface AlertDialogDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/** States the consequence of the decision; announced when the dialog opens. */
export const AlertDialogDescription = forwardRef<HTMLParagraphElement, AlertDialogDescriptionProps>(
  function AlertDialogDescription({ className, ...rest }, ref) {
    return (
      <BaseAlertDialog.Description
        ref={ref}
        className={cx("jp-alert-dialog__description", className)}
        {...rest}
      />
    );
  },
);

export interface AlertDialogFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** Holds the Cancel and Action buttons, Cancel first. */
export const AlertDialogFooter = forwardRef<HTMLDivElement, AlertDialogFooterProps>(
  function AlertDialogFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cx("jp-alert-dialog__footer", className)} {...rest} />;
  },
);

export interface AlertDialogCancelProps extends ComponentPropsWithoutRef<"button"> {}

/** Dismisses the alert dialog without acting. Rendered as an outline Button. */
export const AlertDialogCancel = forwardRef<HTMLButtonElement, AlertDialogCancelProps>(
  function AlertDialogCancel(props, ref) {
    return (
      <BaseAlertDialog.Close
        ref={ref}
        render={<Button variant="outline" tone="neutral" />}
        {...(props as object)}
      />
    );
  },
);

export interface AlertDialogActionProps extends ComponentPropsWithoutRef<"button"> {
  /**
   * Colour meaning of the button. Keep `danger` for destructive actions.
   * @default "danger"
   */
  tone?: "danger" | "accent";
}

/** Confirms the decision and closes the alert dialog. Rendered as a solid Button. */
export const AlertDialogAction = forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  function AlertDialogAction({ tone = "danger", ...rest }, ref) {
    return (
      <BaseAlertDialog.Close ref={ref} render={<Button tone={tone} />} {...(rest as object)} />
    );
  },
);
