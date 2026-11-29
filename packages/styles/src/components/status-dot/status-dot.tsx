import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

export interface StatusDotProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** Text naming the status, for example "Online". It is always in the DOM, so assistive technology reads it. */
  label: ReactNode;
  /**
   * Meaning of the status. It picks the dot colour.
   * @default "neutral"
   */
  tone?: "success" | "warning" | "danger" | "info" | "neutral";
  /**
   * Shows the label next to the dot. When false the label is visually hidden but still read.
   * @default true
   */
  showLabel?: boolean;
  /**
   * Adds an expanding halo to draw the eye to a live status.
   * @default false
   */
  pulse?: boolean;
}

/** A small coloured dot with a text label naming the status. */
export const StatusDot = forwardRef<HTMLSpanElement, StatusDotProps>(function StatusDot(
  { label, tone = "neutral", showLabel = true, pulse = false, className, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx("jp-status-dot", className)}
      data-tone={tone}
      data-pulse={pulse ? "" : undefined}
      {...rest}
    >
      <span className="jp-status-dot__dot" aria-hidden="true" />
      <span className="jp-status-dot__label" data-hidden={showLabel ? undefined : ""}>
        {label}
      </span>
    </span>
  );
});
