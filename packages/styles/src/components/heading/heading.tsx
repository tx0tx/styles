import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

type HeadingSize = "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl";

const DEFAULT_SIZE_BY_LEVEL = {
  1: "4xl",
  2: "3xl",
  3: "2xl",
  4: "xl",
  5: "lg",
  6: "md",
} as const satisfies Record<1 | 2 | 3 | 4 | 5 | 6, HeadingSize>;

export interface HeadingProps extends ComponentPropsWithoutRef<"h2"> {
  /**
   * Semantic level, rendered as `<h1>` to `<h6>`. Choose it for the page outline, not for looks.
   * @default 2
   */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Visual size from the type scale. Defaults to a size that matches `level`.
   */
  size?: HeadingSize;
  /**
   * Balances line lengths so a wrapped heading has no short last line.
   * @default false
   */
  balance?: boolean;
}

/** A heading whose semantic level is independent of its visual size. */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  { level = 2, size, balance = false, className, ...rest },
  ref,
) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      ref={ref}
      className={cx("jp-heading", className)}
      data-size={size ?? DEFAULT_SIZE_BY_LEVEL[level]}
      data-balance={balance ? "" : undefined}
      {...rest}
    />
  );
});
