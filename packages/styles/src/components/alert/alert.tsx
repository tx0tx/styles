"use client";

import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CloseIcon, STATUS_ICONS, type StatusTone } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface AlertProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /**
   * Meaning of the message. It picks the colours, the default icon and the default `role`.
   * @default "info"
   */
  tone?: StatusTone;
  /**
   * `soft` tints the background, `outline` draws a border only, `solid` fills with the tone colour.
   * @default "soft"
   */
  variant?: "soft" | "outline" | "solid";
  /** Replaces the icon for the tone. Pass `null` to hide the icon. */
  icon?: ReactNode;
  /** Called when the dismiss button is clicked. The button is only rendered when this is set. */
  onDismiss?: () => void;
  /**
   * Accessible name of the dismiss button. Translate it for your locale.
   * @default "Dismiss"
   */
  dismissLabel?: string;
}

/** An inline message about the state of a page, form or task. */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  const {
    tone = "info",
    variant = "soft",
    icon,
    onDismiss,
    dismissLabel = "Dismiss",
    role,
    className,
    children,
    ...rest
  } = useDefaults("Alert", props);
  const ToneIcon = STATUS_ICONS[tone];
  const urgent = tone === "danger" || tone === "warning";

  return (
    <div
      ref={ref}
      role={role ?? (urgent ? "alert" : "status")}
      className={cx("jp-alert", className)}
      data-tone={tone}
      data-variant={variant}
      {...rest}
    >
      {icon === null ? null : <span className="jp-alert__icon">{icon ?? <ToneIcon />}</span>}
      <div className="jp-alert__body">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          className="jp-alert__dismiss"
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <CloseIcon />
        </button>
      ) : null}
    </div>
  );
});

export interface AlertTitleProps extends ComponentPropsWithoutRef<"div"> {}

/** The alert's one-line summary. */
export const AlertTitle = forwardRef<HTMLDivElement, AlertTitleProps>(function AlertTitle(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-alert__title", className)} {...rest} />;
});

export interface AlertDescriptionProps extends ComponentPropsWithoutRef<"div"> {}

/** Supporting detail under the title. */
export const AlertDescription = forwardRef<HTMLDivElement, AlertDescriptionProps>(
  function AlertDescription({ className, ...rest }, ref) {
    return <div ref={ref} className={cx("jp-alert__description", className)} {...rest} />;
  },
);

export interface AlertActionsProps extends ComponentPropsWithoutRef<"div"> {}

/** Row for buttons or links that respond to the message. */
export const AlertActions = forwardRef<HTMLDivElement, AlertActionsProps>(function AlertActions(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-alert__actions", className)} {...rest} />;
});
