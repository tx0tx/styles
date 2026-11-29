import {
  Children,
  type ComponentPropsWithoutRef,
  createElement,
  forwardRef,
  type ReactNode,
} from "react";
import { cx } from "../../internal/cx.ts";

export interface FooterProps extends ComponentPropsWithoutRef<"footer"> {
  /** Logo, name and a short description shown before the link columns. */
  brand?: ReactNode;
  /** FooterColumn elements, then a FooterBottom. */
  children?: ReactNode;
}

/** A site footer: a brand slot, columns of links and a legal row. Renders the page's contentinfo landmark. */
export const Footer = forwardRef<HTMLElement, FooterProps>(function Footer(
  { brand, className, children, ...rest },
  ref,
) {
  return (
    <footer ref={ref} className={cx("jp-footer", className)} {...rest}>
      {brand ? <div className="jp-footer__brand">{brand}</div> : null}
      {children}
    </footer>
  );
});

export interface FooterColumnProps extends Omit<ComponentPropsWithoutRef<"nav">, "title"> {
  /** Column heading, for example "Product". It also names the column's navigation landmark. */
  title: string;
  /**
   * Semantic level of the heading. Choose it for the page outline, not for looks.
   * @default 2
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The links. Each child is wrapped in a list item. */
  children?: ReactNode;
}

/** A titled list of links. Each column is its own navigation landmark named by its title. */
export const FooterColumn = forwardRef<HTMLElement, FooterColumnProps>(function FooterColumn(
  { title, headingLevel = 2, className, children, ...rest },
  ref,
) {
  return (
    <nav ref={ref} className={cx("jp-footer__column", className)} aria-label={title} {...rest}>
      {createElement(`h${headingLevel}`, { className: "jp-footer__title" }, title)}
      <ul className="jp-footer__list">
        {Children.map(children, (child) => (
          <li className="jp-footer__item">{child}</li>
        ))}
      </ul>
    </nav>
  );
});

export interface FooterBottomProps extends ComponentPropsWithoutRef<"div"> {}

/** The row under the columns for copyright, legal links and social icons. */
export const FooterBottom = forwardRef<HTMLDivElement, FooterBottomProps>(function FooterBottom(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-footer__bottom", className)} {...rest} />;
});
