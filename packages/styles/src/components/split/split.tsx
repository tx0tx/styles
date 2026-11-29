import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { type SpaceStep, spaceVar, withCustomProperties } from "../../internal/layout-style.ts";

export interface SplitProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Width ratio of main to aside.
   * @default "2:1"
   */
  ratio?: "1:1" | "2:1" | "3:1" | "1:2";
  /**
   * Which side the aside sits on when the panes are side by side.
   * @default "end"
   */
  asidePosition?: "start" | "end";
  /**
   * Space between the panes, as a space token step such as `"4"` or `"8"`.
   * @default "6"
   */
  gap?: SpaceStep;
  /**
   * Container width below which the panes stack. Measured on the Split itself, not the viewport.
   * @default "md"
   */
  collapseBelow?: "sm" | "md" | "lg";
}

/** Places a main pane beside an aside, stacking them when their container is narrow. */
export const Split = forwardRef<HTMLDivElement, SplitProps>(function Split(
  {
    ratio = "2:1",
    asidePosition = "end",
    gap = "6",
    collapseBelow = "md",
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("jp-split", className)}
      data-ratio={ratio}
      data-aside={asidePosition}
      data-collapse={collapseBelow}
      style={withCustomProperties({ "--jp-split-gap": spaceVar(gap) }, style)}
      {...rest}
    >
      <div className="jp-split__layout">{children}</div>
    </div>
  );
});

export interface SplitMainProps extends ComponentPropsWithoutRef<"div"> {}

/** The primary pane. It comes first in the DOM so it is read first. */
export const SplitMain = forwardRef<HTMLDivElement, SplitMainProps>(function SplitMain(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-split__main", className)} {...rest} />;
});

export interface SplitAsideProps extends ComponentPropsWithoutRef<"div"> {}

/** The secondary pane, for supporting content such as filters or details. */
export const SplitAside = forwardRef<HTMLDivElement, SplitAsideProps>(function SplitAside(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-split__aside", className)} {...rest} />;
});
