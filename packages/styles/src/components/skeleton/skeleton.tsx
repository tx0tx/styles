import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface SkeletonProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * `text` is a line of text, `circle` suits avatars, `rect` suits images and cards.
   * @default "text"
   */
  variant?: "text" | "circle" | "rect";
  /**
   * Number of text lines. The last of several lines is shorter. Only applies to `text`.
   * @default 1
   */
  lines?: number;
  /** Width as a CSS length or a number of pixels. Defaults to the full width, or the height for a circle. */
  width?: string | number;
  /** Height as a CSS length or a number of pixels. Defaults to one line of text, or the width for a circle. */
  height?: string | number;
}

/** A placeholder that holds the shape of content while it loads. Hidden from assistive technology. */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { variant = "text", lines = 1, width, height, className, style, ...rest },
  ref,
) {
  const sized = {
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
    ...style,
  };
  const multiline = variant === "text" && lines > 1;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cx("jp-skeleton", className)}
      data-variant={variant}
      data-lines={multiline ? "" : undefined}
      style={sized}
      {...rest}
    >
      {multiline
        ? Array.from({ length: lines }, (_, index) => (
            <span key={index} className="jp-skeleton__line" />
          ))
        : null}
    </div>
  );
});
