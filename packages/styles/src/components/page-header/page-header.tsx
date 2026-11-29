import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

export interface PageHeaderProps extends Omit<ComponentPropsWithoutRef<"header">, "title"> {
  /** The page title, rendered as a heading. */
  title: ReactNode;
  /**
   * Heading level of the title, chosen to fit the page outline.
   * @default 1
   */
  level?: 1 | 2 | 3;
  /** Supporting text under the title. */
  description?: ReactNode;
  /** Breadcrumb trail shown above the title, usually a `<nav aria-label="Breadcrumb">`. */
  breadcrumb?: ReactNode;
  /** Actions aligned to the end of the title row, such as buttons. */
  actions?: ReactNode;
  /** Secondary information under the description, such as badges or a last-updated time. */
  meta?: ReactNode;
}

/** The title area at the top of a page: breadcrumb, title, description, meta and actions. */
export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  { title, level = 1, description, breadcrumb, actions, meta, className, ...rest },
  ref,
) {
  const Heading = `h${level}` as const;
  return (
    <header ref={ref} className={cx("jp-page-header", className)} {...rest}>
      {breadcrumb ? <div className="jp-page-header__breadcrumb">{breadcrumb}</div> : null}
      <div className="jp-page-header__row">
        <div className="jp-page-header__heading">
          <Heading className="jp-page-header__title">{title}</Heading>
          {description ? <p className="jp-page-header__description">{description}</p> : null}
          {meta ? <div className="jp-page-header__meta">{meta}</div> : null}
        </div>
        {actions ? <div className="jp-page-header__actions">{actions}</div> : null}
      </div>
    </header>
  );
});
