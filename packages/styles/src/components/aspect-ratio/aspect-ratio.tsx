import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { withCustomProperties } from "../../internal/layout-style.ts";

export interface AspectRatioProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Width divided by height, e.g. `16 / 9` or `1` for a square.
   * @default 1
   */
  ratio?: number;
}

/** Reserves a box with a fixed width-to-height ratio and fills it with its media child. */
export const AspectRatio = forwardRef<HTMLDivElement, AspectRatioProps>(function AspectRatio(
  { ratio = 1, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("jp-aspect-ratio", className)}
      style={withCustomProperties({ "--jp-aspect-ratio": ratio }, style)}
      {...rest}
    />
  );
});
