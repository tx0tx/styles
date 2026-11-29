import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { type SpaceStep, spaceVar, withCustomProperties } from "../../internal/layout-style.ts";

export interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Maximum content width. `full` removes the limit but keeps the inline padding.
   * @default "lg"
   */
  size?: "sm" | "md" | "lg" | "xl" | "full";
  /**
   * Inline padding, as a space token step such as `"4"` or `"6"`.
   * @default "4"
   */
  padding?: SpaceStep;
}

/** Centres content in a max-width column with inline padding. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { size = "lg", padding = "4", className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("jp-container", className)}
      data-size={size}
      style={withCustomProperties({ "--jp-container-padding": spaceVar(padding) }, style)}
      {...rest}
    />
  );
});
