import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  /**
   * Visual weight.
   * @default "soft"
   */
  variant?: "solid" | "soft" | "outline";
  /**
   * Colour meaning. Pair status tones with text that states the status.
   * @default "neutral"
   */
  tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info";
  /**
   * Text and padding size.
   * @default "md"
   */
  size?: "sm" | "md";
  /**
   * Shows a leading dot, for live or status indicators.
   * @default false
   */
  dot?: boolean;
}

/** A short, non-interactive label for status, category or count. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "soft", tone = "neutral", size = "md", dot = false, className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx("jp-badge", className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      {...rest}
    >
      {dot ? <span className="jp-badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
});
