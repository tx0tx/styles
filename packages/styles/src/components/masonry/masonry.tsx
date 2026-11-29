import { Children, type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { withCustomProperties } from "../../internal/layout-style.ts";

export interface MasonryProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Number of columns. With the default flow it is the maximum: columns drop away as the container narrows. With `preserveOrder` it is exact.
   * @default 3
   */
  columns?: number;
  /**
   * Space between items, as a `--jp-space-*` step.
   * @default "4"
   */
  gap?: "2" | "3" | "4" | "6";
  /**
   * Deals items out left to right, then down, so the visual reading order matches the sequence you pass. Uses a fixed column count and the DOM follows columns, not rows; see the accessibility notes.
   * @default false
   */
  preserveOrder?: boolean;
}

/** A column layout for items of different heights that packs them without gaps. */
export const Masonry = forwardRef<HTMLDivElement, MasonryProps>(function Masonry(
  { columns = 3, gap = "4", preserveOrder = false, className, style, children, ...rest },
  ref,
) {
  const items = preserveOrder ? Children.toArray(children) : [];
  return (
    <div
      ref={ref}
      className={cx("jp-masonry", className)}
      data-gap={gap}
      data-preserve-order={preserveOrder ? "" : undefined}
      style={withCustomProperties({ "--jp-masonry-columns": columns }, style)}
      {...rest}
    >
      {preserveOrder
        ? Array.from({ length: columns }, (_, column) => (
            <div key={column} className="jp-masonry__column">
              {items.filter((_item, index) => index % columns === column)}
            </div>
          ))
        : children}
    </div>
  );
});
