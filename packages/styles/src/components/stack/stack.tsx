import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { type SpaceStep, spaceVar, withCustomProperties } from "../../internal/layout-style.ts";

export interface StackProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Space between children, as a space token step such as `"2"` or `"6"`.
   * @default "4"
   */
  gap?: SpaceStep;
  /**
   * Cross-axis (horizontal) alignment of the children.
   * @default "stretch"
   */
  align?: "start" | "center" | "end" | "stretch";
  /**
   * Draws a rule between children. The gap is split evenly on both sides of each rule.
   * @default false
   */
  dividers?: boolean;
}

/** Lays children out in a vertical column with consistent spacing. */
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { gap = "4", align = "stretch", dividers = false, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("jp-stack", className)}
      data-align={align}
      data-dividers={dividers ? "" : undefined}
      style={withCustomProperties({ "--jp-stack-gap": spaceVar(gap) }, style)}
      {...rest}
    />
  );
});
