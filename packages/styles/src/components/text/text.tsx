import { type ComponentPropsWithoutRef, forwardRef, type Ref } from "react";
import { cx } from "../../internal/cx.ts";

export interface TextProps extends ComponentPropsWithoutRef<"p"> {
  /**
   * Element to render. Pick the one with the right meaning; style is unaffected.
   * @default "p"
   */
  as?: "p" | "span" | "div" | "label" | "strong" | "em";
  /**
   * Font size from the type scale.
   * @default "md"
   */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /**
   * Colour meaning.
   * @default "default"
   */
  tone?: "default" | "muted" | "subtle" | "accent" | "success" | "warning" | "danger";
  /** Font weight. Inherits when omitted, so `strong` stays bold. */
  weight?: "regular" | "medium" | "semibold" | "bold";
  /**
   * Keeps the text on one line and ends it with an ellipsis. Needs a bounded width.
   * @default false
   */
  truncate?: boolean;
  /** Clamps the text to this many lines with an ellipsis. Ignored when `truncate` is set. */
  lineClamp?: 2 | 3 | 4 | 5 | 6;
  /** The id of the control a `label` describes. Only applied when `as` is `"label"`. */
  htmlFor?: string;
}

/** Body text with size, tone, weight and truncation options. */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  {
    as = "p",
    size = "md",
    tone = "default",
    weight,
    truncate = false,
    lineClamp,
    htmlFor,
    className,
    ...rest
  },
  ref,
) {
  // The element union has no common ref or handler type, so it is typed as the base element.
  const Tag = as as "p";
  return (
    <Tag
      ref={ref as Ref<HTMLParagraphElement>}
      className={cx("jp-text", className)}
      data-size={size}
      data-tone={tone}
      data-weight={weight}
      data-truncate={truncate ? "" : undefined}
      data-line-clamp={truncate ? undefined : lineClamp}
      {...(as === "label" && htmlFor !== undefined ? { htmlFor } : {})}
      {...rest}
    />
  );
});
