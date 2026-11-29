"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface BottomNavProps extends ComponentPropsWithoutRef<"nav"> {
  /**
   * Accessible name of the navigation landmark. Translate it with the rest of the UI.
   * @default "Primary"
   */
  "aria-label"?: string;
  /** BottomNavItem elements. Three to five fit comfortably. */
  children?: ReactNode;
  /**
   * `fixed` pins the bar to the bottom of the viewport; add bottom padding to the page so content is not covered. `sticky` pins it to the bottom of its scroll container and keeps it in the flow.
   * @default "sticky"
   */
  position?: "fixed" | "sticky" | "static";
  /**
   * Viewport width below which the bar is shown. Wider viewports hide it, for apps that use a Navbar or Sidebar there.
   * @default "always"
   */
  showBelow?: "sm" | "md" | "lg" | "always";
}

/** A tab bar of three to five top-level destinations along the bottom of a small screen. It pads for the device's safe area. */
export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(function BottomNav(props, ref) {
  const {
    "aria-label": ariaLabel = "Primary",
    position = "sticky",
    showBelow = "always",
    className,
    children,
    ...rest
  } = useDefaults("BottomNav", props);
  return (
    <nav
      ref={ref}
      className={cx("jp-bottom-nav", className)}
      aria-label={ariaLabel}
      data-position={position}
      data-show-below={showBelow}
      {...rest}
    >
      <ul className="jp-bottom-nav__list">{children}</ul>
    </nav>
  );
});

export interface BottomNavItemProps extends ComponentPropsWithoutRef<"a"> {
  /** The icon above the label. Hide it from assistive technology; the library icons already do. */
  icon: ReactNode;
  /** The visible label. Keep it to one short word. */
  children: ReactNode;
  /**
   * Marks the link for the page the user is on: sets `aria-current="page"` and the active style.
   * @default false
   */
  current?: boolean;
  /** Replace the rendered element, e.g. `render={<RouterLink to="/search" />}`. */
  render?: useRender.RenderProp;
}

/** One destination: an icon over a label. Pass `current` for the page being shown; it never reads the URL itself. */
export const BottomNavItem = forwardRef<HTMLAnchorElement, BottomNavItemProps>(
  function BottomNavItem({ icon, current = false, render, children, ...rest }, ref) {
    const link = useRender({
      render,
      ref,
      defaultTagName: "a",
      props: mergeProps<"a">(
        {
          className: "jp-bottom-nav__link",
          "aria-current": current ? "page" : undefined,
          children: (
            <>
              <span className="jp-bottom-nav__icon">{icon}</span>
              <span className="jp-bottom-nav__label">{children}</span>
            </>
          ),
        },
        rest,
      ),
    });
    return <li className="jp-bottom-nav__item">{link}</li>;
  },
);
