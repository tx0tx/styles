"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  isValidElement,
  type ReactNode,
  useContext,
} from "react";
import { cx } from "../../internal/cx.ts";
import { ChevronRightIcon, EllipsisIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover.tsx";

const SeparatorContext = createContext<ReactNode>(null);

export interface BreadcrumbsProps extends ComponentPropsWithoutRef<"nav"> {
  /**
   * Accessible name of the navigation landmark. Translate it with the rest of the UI.
   * @default "Breadcrumb"
   */
  "aria-label"?: string;
  /** BreadcrumbItem elements, from the top of the hierarchy down to the current page. */
  children?: ReactNode;
  /**
   * What is drawn between items. It is hidden from assistive technology. An SVG separator is mirrored in right-to-left layouts.
   * @default <ChevronRightIcon />
   */
  separator?: ReactNode;
  /**
   * Most items shown before the middle ones collapse into an ellipsis menu.
   * @default 4
   */
  maxItems?: number;
  /**
   * Items kept visible at the start once collapsed.
   * @default 1
   */
  itemsBeforeCollapse?: number;
  /**
   * Items kept visible at the end once collapsed, so the current page and its parent stay in view.
   * @default 2
   */
  itemsAfterCollapse?: number;
  /**
   * Accessible name of the ellipsis button and of the menu it opens. Translate it with the rest of the UI.
   * @default "Show hidden pages"
   */
  ellipsisLabel?: string;
  /**
   * Element the ellipsis menu is rendered into. Pass one inside a themed subtree so the menu inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The path from the top of a site to the current page, with each level a link. Long paths collapse their middle into a menu. */
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  function Breadcrumbs(props, ref) {
    const {
      "aria-label": ariaLabel = "Breadcrumb",
      separator = <ChevronRightIcon />,
      maxItems = 4,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 2,
      ellipsisLabel = "Show hidden pages",
      container,
      className,
      children,
      ...rest
    } = useDefaults("Breadcrumbs", props);
    const items = Children.toArray(children).filter(isValidElement);
    const hiddenCount = items.length - itemsBeforeCollapse - itemsAfterCollapse;
    const collapsed = items.length > maxItems && hiddenCount > 0;
    const hiddenEnd = itemsBeforeCollapse + hiddenCount;

    return (
      <nav ref={ref} className={cx("jp-breadcrumbs", className)} aria-label={ariaLabel} {...rest}>
        <SeparatorContext.Provider value={separator}>
          <ol className="jp-breadcrumbs__list">
            {collapsed ? (
              <>
                {items.slice(0, itemsBeforeCollapse)}
                <li className="jp-breadcrumbs__item">
                  <Popover>
                    <PopoverTrigger className="jp-breadcrumbs__ellipsis" aria-label={ellipsisLabel}>
                      <EllipsisIcon />
                    </PopoverTrigger>
                    <PopoverContent
                      align="start"
                      aria-label={ellipsisLabel}
                      {...(container !== undefined ? { container } : {})}
                    >
                      <ul className="jp-breadcrumbs__overflow">
                        {items.slice(itemsBeforeCollapse, hiddenEnd)}
                      </ul>
                    </PopoverContent>
                  </Popover>
                  <span className="jp-breadcrumbs__separator" aria-hidden="true">
                    {separator}
                  </span>
                </li>
                {items.slice(hiddenEnd)}
              </>
            ) : (
              items
            )}
          </ol>
        </SeparatorContext.Provider>
      </nav>
    );
  },
);

export interface BreadcrumbItemProps extends ComponentPropsWithoutRef<"a"> {
  /**
   * Marks the page the user is on: sets `aria-current="page"` and drops the link styling. Without `href` or `render` the item renders a `<span>`.
   * @default false
   */
  current?: boolean;
  /** Replace the rendered element, e.g. `render={<RouterLink to="/projects" />}`. */
  render?: useRender.RenderProp;
}

/** One level of the path. A link, or plain text for the current page. */
export const BreadcrumbItem = forwardRef<HTMLAnchorElement, BreadcrumbItemProps>(
  function BreadcrumbItem({ current = false, render, ...rest }, ref) {
    const separator = useContext(SeparatorContext);
    const element = useRender({
      render,
      ref,
      defaultTagName: rest.href === undefined && render === undefined ? "span" : "a",
      props: mergeProps<"a">(
        { className: "jp-breadcrumbs__link", "aria-current": current ? "page" : undefined },
        rest,
      ),
    });
    return (
      <li className="jp-breadcrumbs__item">
        {element}
        <span className="jp-breadcrumbs__separator" aria-hidden="true">
          {separator}
        </span>
      </li>
    );
  },
);
