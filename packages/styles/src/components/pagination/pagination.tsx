"use client";

import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, cloneElement, forwardRef, type ReactNode } from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";

export type PaginationRangeItem = number | "start-ellipsis" | "end-ellipsis";

export interface PaginationRangeOptions {
  /** The current page, starting at 1. */
  page: number;
  /** Total number of pages. */
  count: number;
  /** Pages shown on each side of the current page. */
  siblingCount: number;
  /** Pages always shown at the start and at the end. */
  boundaryCount: number;
}

function sequence(start: number, end: number): number[] {
  return Array.from({ length: Math.max(end - start + 1, 0) }, (_, index) => start + index);
}

/**
 * Lists the page numbers to show, with an ellipsis marker wherever pages are skipped. The list
 * keeps the same length as the current page moves, so the control does not change width.
 */
export function getPaginationRange({
  page,
  count,
  siblingCount,
  boundaryCount,
}: PaginationRangeOptions): PaginationRangeItem[] {
  const startPages = sequence(1, Math.min(boundaryCount, count));
  const endPages = sequence(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages[0] === undefined ? count - 1 : endPages[0] - 2,
  );

  let startGap: PaginationRangeItem[] = [];
  if (siblingsStart > boundaryCount + 2) startGap = ["start-ellipsis"];
  else if (boundaryCount + 1 < count - boundaryCount) startGap = [boundaryCount + 1];

  let endGap: PaginationRangeItem[] = [];
  if (siblingsEnd < count - boundaryCount - 1) endGap = ["end-ellipsis"];
  else if (count - boundaryCount > boundaryCount) endGap = [count - boundaryCount];

  return [
    ...startPages,
    ...startGap,
    ...sequence(siblingsStart, siblingsEnd),
    ...endGap,
    ...endPages,
  ];
}

export interface PaginationProps
  extends Omit<ComponentPropsWithoutRef<"nav">, "onChange" | "children"> {
  /**
   * Accessible name of the navigation landmark. Translate it with the rest of the UI.
   * @default "Pagination"
   */
  "aria-label"?: string;
  /** Total number of pages. */
  count: number;
  /** Controlled current page, starting at 1. */
  page?: number;
  /**
   * Initial page when uncontrolled.
   * @default 1
   */
  defaultPage?: number;
  /** Called with the new page when the user picks one. Also called in link mode, without preventing navigation. */
  onPageChange?: (page: number) => void;
  /** Switches to link mode: every control becomes an anchor whose `href` is returned for its page. Without it the controls are buttons. */
  getHref?: (page: number) => string;
  /** Link mode only. Replace the rendered anchor with a router link, e.g. `renderLink={(props) => <RouterLink to={props.href ?? "/"} {...props} />}`. */
  renderLink?: useRender.RenderProp;
  /**
   * Pages shown on each side of the current page.
   * @default 1
   */
  siblingCount?: number;
  /**
   * Pages always shown at the start and at the end.
   * @default 1
   */
  boundaryCount?: number;
  /**
   * Adds buttons that jump to the first and last page.
   * @default false
   */
  showFirstLast?: boolean;
  /**
   * Shows "Page 3 of 12" between previous and next instead of page numbers.
   * @default false
   */
  compact?: boolean;
  /**
   * Control size.
   * @default "md"
   */
  size?: "sm" | "md";
  /**
   * Accessible name of the previous button. Translate it with the rest of the UI.
   * @default "Previous page"
   */
  previousLabel?: string;
  /**
   * Accessible name of the next button. Translate it with the rest of the UI.
   * @default "Next page"
   */
  nextLabel?: string;
  /**
   * Accessible name of the first-page button. Translate it with the rest of the UI.
   * @default "First page"
   */
  firstLabel?: string;
  /**
   * Accessible name of the last-page button. Translate it with the rest of the UI.
   * @default "Last page"
   */
  lastLabel?: string;
  /**
   * Accessible name of a page-number control. Translate it with the rest of the UI.
   * @default (page) => `Page ${page}`
   */
  pageLabel?: (page: number) => string;
  /**
   * Text of the compact variant. Translate it with the rest of the UI.
   * @default (page, count) => `Page ${page} of ${count}`
   */
  summaryLabel?: (page: number, count: number) => string;
}

/** Page controls with ellipses, previous and next. Buttons by default, links when `getHref` is given. */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(props, ref) {
  const {
    "aria-label": ariaLabel = "Pagination",
    count,
    page: pageProp,
    defaultPage = 1,
    onPageChange,
    getHref,
    renderLink,
    siblingCount = 1,
    boundaryCount = 1,
    showFirstLast = false,
    compact = false,
    size = "md",
    previousLabel = "Previous page",
    nextLabel = "Next page",
    firstLabel = "First page",
    lastLabel = "Last page",
    pageLabel = (page: number) => `Page ${page}`,
    summaryLabel = (page: number, count: number) => `Page ${page} of ${count}`,
    className,
    ...rest
  } = useDefaults("Pagination", props);
  const [value, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });
  const page = Math.min(Math.max(value, 1), Math.max(count, 1));

  function linkRender(href: string): useRender.RenderProp {
    if (typeof renderLink === "function") {
      return (linkProps, state) => renderLink({ ...linkProps, href } as typeof linkProps, state);
    }
    // biome-ignore lint/a11y/useValidAnchor lint/a11y/useAnchorContent: href is injected by cloneElement and Button supplies the content as children.
    return cloneElement(renderLink ?? <a />, { href });
  }

  function control(target: number, label: string, content: ReactNode, disabled = false) {
    const current = target === page && !disabled;
    // A disabled end control is an anchor without href, the ARIA pattern for a disabled link.
    // biome-ignore lint/a11y/useValidAnchor lint/a11y/useAnchorContent: intentionally href-less; Button supplies the content as children.
    const disabledLink = <a role="link" />;
    return (
      <Button
        variant={current ? "solid" : "ghost"}
        tone={current ? "accent" : "neutral"}
        size={size}
        aria-label={label}
        aria-current={current ? "page" : undefined}
        disabled={disabled}
        className="jp-pagination__control"
        onClick={() => {
          if (target !== page) setPage(target);
        }}
        {...(getHref ? { render: disabled ? disabledLink : linkRender(getHref(target)) } : {})}
      >
        {content}
      </Button>
    );
  }

  return (
    <nav
      ref={ref}
      className={cx("jp-pagination", className)}
      aria-label={ariaLabel}
      data-size={size}
      {...rest}
    >
      <ul className="jp-pagination__list">
        {showFirstLast ? <li>{control(1, firstLabel, <ChevronsLeftIcon />, page <= 1)}</li> : null}
        <li>{control(page - 1, previousLabel, <ChevronLeftIcon />, page <= 1)}</li>
        {compact ? (
          <li className="jp-pagination__summary">{summaryLabel(page, count)}</li>
        ) : (
          getPaginationRange({ page, count, siblingCount, boundaryCount }).map((item) =>
            typeof item === "number" ? (
              <li key={item}>{control(item, pageLabel(item), item)}</li>
            ) : (
              <li key={item} className="jp-pagination__ellipsis">
                <span aria-hidden="true">…</span>
              </li>
            ),
          )
        )}
        <li>{control(page + 1, nextLabel, <ChevronRightIcon />, page >= count)}</li>
        {showFirstLast ? (
          <li>{control(count, lastLabel, <ChevronsRightIcon />, page >= count)}</li>
        ) : null}
      </ul>
    </nav>
  );
});
