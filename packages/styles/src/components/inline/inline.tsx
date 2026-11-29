import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { type SpaceStep, spaceVar, withCustomProperties } from "../../internal/layout-style.ts";

export interface InlineProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Space between children, as a space token step such as `"2"` or `"6"`.
   * @default "2"
   */
  gap?: SpaceStep;
  /**
   * Vertical alignment of the children within each row.
   * @default "center"
   */
  align?: "start" | "center" | "end" | "baseline" | "stretch";
  /**
   * Horizontal distribution of the children within each row.
   * @default "start"
   */
  justify?: "start" | "center" | "end" | "between";
  /**
   * Lets children wrap onto new rows. When false, they stay on one row and may shrink.
   * @default true
   */
  wrap?: boolean;
}

/** Lays children out in a horizontal row that wraps when space runs out. */
export const Inline = forwardRef<HTMLDivElement, InlineProps>(function Inline(
  { gap = "2", align = "center", justify = "start", wrap = true, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("jp-inline", className)}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? "" : undefined}
      style={withCustomProperties({ "--jp-inline-gap": spaceVar(gap) }, style)}
      {...rest}
    />
  );
});
