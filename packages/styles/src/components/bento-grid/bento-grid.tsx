import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { Heading } from "../heading/heading.tsx";

export interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Columns once the grid is wide enough for the full layout. Below that it uses two columns,
   * then one, so spans never overflow a narrow container.
   * @default 4
   */
  columns?: 3 | 4;
}

/** An asymmetric grid of feature tiles that collapses to one column in a narrow container. */
export const BentoGrid = forwardRef<HTMLDivElement, BentoGridProps>(function BentoGrid(
  { columns = 4, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("jp-bento-grid", className)} data-columns={columns} {...rest}>
      <ul className="jp-bento-grid__items">{children}</ul>
    </div>
  );
});

export interface BentoItemProps extends Omit<ComponentPropsWithoutRef<"li">, "title"> {
  /**
   * Columns the tile spans in the full layout. Clamped to the grid's `columns`, and to two in the
   * middle layout.
   * @default 1
   */
  colSpan?: 1 | 2 | 3 | 4;
  /**
   * Rows the tile spans in the full layout. Ignored in narrower layouts.
   * @default 1
   */
  rowSpan?: 1 | 2 | 3;
  /**
   * `subtle` is a recessed tile; `accent` fills the tile with the accent colour.
   * @default "default"
   */
  tone?: "default" | "subtle" | "accent";
  /** Heading of the tile. */
  title?: ReactNode;
  /** Short text under the title. */
  description?: ReactNode;
  /** Illustration, screenshot or chart shown above the text. It fills the free space of the tile. */
  media?: ReactNode;
  /**
   * Semantic level of the title.
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6;
}

/** One tile of a BentoGrid. Give it spans to make the grid asymmetric. */
export const BentoItem = forwardRef<HTMLLIElement, BentoItemProps>(function BentoItem(
  {
    colSpan = 1,
    rowSpan = 1,
    tone = "default",
    title,
    description,
    media,
    level = 3,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <li
      ref={ref}
      className={cx("jp-bento-item", className)}
      data-col-span={colSpan}
      data-row-span={rowSpan}
      data-tone={tone}
      {...rest}
    >
      {media ? <div className="jp-bento-item__media">{media}</div> : null}
      {title || description || children ? (
        <div className="jp-bento-item__body">
          {title ? (
            <Heading level={level} size="xl" className="jp-bento-item__title">
              {title}
            </Heading>
          ) : null}
          {description ? <p className="jp-bento-item__description">{description}</p> : null}
          {children}
        </div>
      ) : null}
    </li>
  );
});
