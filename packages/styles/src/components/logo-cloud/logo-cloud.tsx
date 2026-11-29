import { Children, type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

export interface LogoCloudProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Short caption above the logos, such as "Trusted by teams at". */
  title?: ReactNode;
  /**
   * `row` centres the logos in one wrapping row; `grid` sets them in even cells that gain
   * columns as the cloud widens.
   * @default "row"
   */
  variant?: "row" | "grid";
  /**
   * Shows the logos desaturated and dimmed until hovered or focused. Always full colour under
   * forced colours and on devices without hover.
   * @default false
   */
  grayscale?: boolean;
}

/** A band of customer or partner logos. Pass each logo as a child; it becomes a list item. */
export const LogoCloud = forwardRef<HTMLElement, LogoCloudProps>(function LogoCloud(
  { title, variant = "row", grayscale = false, className, children, ...rest },
  ref,
) {
  return (
    <section
      ref={ref}
      className={cx("jp-logo-cloud", className)}
      data-variant={variant}
      data-grayscale={grayscale ? "" : undefined}
      {...rest}
    >
      {title ? <p className="jp-logo-cloud__title">{title}</p> : null}
      <ul className="jp-logo-cloud__list">
        {Children.map(children, (child) => (
          <li className="jp-logo-cloud__item">{child}</li>
        ))}
      </ul>
    </section>
  );
});
