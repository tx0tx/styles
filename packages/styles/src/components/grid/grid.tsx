import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { type SpaceStep, spaceVar, withCustomProperties } from "../../internal/layout-style.ts";

export interface GridProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Number of equal-width columns. Ignored when `minItemWidth` is set.
   * @default 1
   */
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  /**
   * Switches to auto-fit mode: as many columns as fit, each at least this wide, e.g. `"16rem"`.
   * Must be a CSS length.
   */
  minItemWidth?: string;
  /**
   * Space between rows and columns, as a space token step such as `"4"` or `"6"`.
   * @default "4"
   */
  gap?: SpaceStep;
}

/** Arranges children in a grid with fixed columns or as many columns as fit. */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { columns = 1, minItemWidth, gap = "4", className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("jp-grid", className)}
      data-mode={minItemWidth === undefined ? "fixed" : "auto"}
      style={withCustomProperties(
        {
          "--jp-grid-gap": spaceVar(gap),
          "--jp-grid-columns": columns,
          "--jp-grid-min-item": minItemWidth,
        },
        style,
      )}
      {...rest}
    />
  );
});
