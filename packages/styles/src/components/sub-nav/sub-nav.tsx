"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface SubNavProps extends ComponentPropsWithoutRef<"nav"> {
  /** Accessible name of the navigation landmark, for example "Project sections". Required because a page usually has several navs. */
  "aria-label": string;
  /** SubNavItem elements. */
  children?: ReactNode;
  /**
   * `underline` draws a rule under the bar and marks the current link with an accent line; `pill` fills the current link.
   * @default "underline"
   */
  variant?: "underline" | "pill";
}

/** Secondary horizontal navigation under a page header. It scrolls sideways when the links do not fit. */
export const SubNav = forwardRef<HTMLElement, SubNavProps>(function SubNav(props, ref) {
  const { variant = "underline", className, children, ...rest } = useDefaults("SubNav", props);
  const listRef = useRef<HTMLUListElement | null>(null);
  const revealed = useRef<Element | null>(null);

  // Runs after every render but only scrolls when the current item changes, so a user's own scrolling is left alone.
  useEffect(() => {
    const current = listRef.current?.querySelector('[aria-current="page"]');
    if (!current || current === revealed.current) return;
    revealed.current = current;
    // jsdom does not implement scrollIntoView.
    if (typeof current.scrollIntoView === "function") {
      current.scrollIntoView({ block: "nearest", inline: "center" });
    }
  });

  return (
    <nav ref={ref} className={cx("jp-sub-nav", className)} data-variant={variant} {...rest}>
      <ul ref={listRef} className="jp-sub-nav__list">
        {children}
      </ul>
    </nav>
  );
});

export interface SubNavItemProps extends ComponentPropsWithoutRef<"a"> {
  /**
   * Marks the link for the section the user is on: sets `aria-current="page"` and the active style.
   * @default false
   */
  current?: boolean;
  /** Replace the rendered element, e.g. `render={<RouterLink to="/settings" />}`. */
  render?: useRender.RenderProp;
}

/** One section link. Pass `current` for the section being shown; it never reads the URL itself. */
export const SubNavItem = forwardRef<HTMLAnchorElement, SubNavItemProps>(function SubNavItem(
  { current = false, render, ...rest },
  ref,
) {
  const link = useRender({
    render,
    ref,
    defaultTagName: "a",
    props: mergeProps<"a">(
      { className: "jp-sub-nav__link", "aria-current": current ? "page" : undefined },
      rest,
    ),
  });
  return <li className="jp-sub-nav__item">{link}</li>;
});
