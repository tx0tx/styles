import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface SpinnerProps extends ComponentPropsWithoutRef<"span"> {
  /**
   * Accessible name announced to screen readers. Translate it for your locale.
   * @default "Loading"
   */
  label?: string;
  /**
   * Diameter of the spinner.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * `current` uses the surrounding text colour, which suits spinners inside buttons or banners.
   * @default "accent"
   */
  tone?: "accent" | "neutral" | "current";
}

/** A looping indicator that something is loading. */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { label = "Loading", size = "md", tone = "accent", className, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      role="status"
      className={cx("jp-spinner", className)}
      data-size={size}
      data-tone={tone}
      {...rest}
    >
      <span className="jp-spinner__ring" aria-hidden="true" />
      <span className="jp-spinner__label">{label}</span>
    </span>
  );
});
