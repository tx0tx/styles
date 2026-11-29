import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

type ListMarker = "disc" | "circle" | "square" | "decimal" | "none";

export interface ListProps extends ComponentPropsWithoutRef<"ul"> {
  /**
   * Renders an `<ol>` instead of a `<ul>`. Use when the order matters.
   * @default false
   */
  ordered?: boolean;
  /** Marker style. Defaults to `decimal` for ordered lists and `disc` otherwise. */
  marker?: ListMarker;
  /**
   * Space between items.
   * @default "normal"
   */
  spacing?: "tight" | "normal" | "relaxed";
}

/** A bulleted, numbered or unmarked list. */
export const List = forwardRef<HTMLUListElement, ListProps>(function List(
  { ordered = false, marker, spacing = "normal", className, ...rest },
  ref,
) {
  // `ol` and `ul` share every prop; only the ref element type differs.
  const Tag = (ordered ? "ol" : "ul") as "ul";
  const resolvedMarker = marker ?? (ordered ? "decimal" : "disc");
  return (
    <Tag
      // Safari drops list semantics when `list-style` is none unless the role is explicit.
      role={resolvedMarker === "none" ? "list" : undefined}
      ref={ref}
      className={cx("jp-list", className)}
      data-marker={resolvedMarker}
      data-spacing={spacing}
      {...rest}
    />
  );
});

export interface ListItemProps extends ComponentPropsWithoutRef<"li"> {
  /** Decorative icon shown in place of the marker. Hidden from assistive technology. */
  icon?: ReactNode;
}

/** One item in a List, with an optional leading icon. */
export const ListItem = forwardRef<HTMLLIElement, ListItemProps>(function ListItem(
  { icon, className, children, ...rest },
  ref,
) {
  return (
    <li
      ref={ref}
      className={cx("jp-list__item", className)}
      data-has-icon={icon ? "" : undefined}
      {...rest}
    >
      {icon ? (
        <>
          <span className="jp-list__icon" aria-hidden="true">
            {icon}
          </span>
          <span className="jp-list__content">{children}</span>
        </>
      ) : (
        children
      )}
    </li>
  );
});
