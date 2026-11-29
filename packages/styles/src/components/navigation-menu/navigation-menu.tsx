"use client";

import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import type { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode, useId } from "react";
import { cx } from "../../internal/cx.ts";
import { ChevronDownIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

/** Gap in pixels between the bar and the shared content panel. */
const PANEL_OFFSET = 8;

export interface NavigationMenuProps
  extends Omit<ComponentPropsWithoutRef<"nav">, "defaultValue" | "onChange"> {
  /** Controlled value of the open item. `null` means every panel is closed. */
  value?: string | null;
  /** Value of the item that is open initially when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the value of the item that opened, or `null` when the panel closed. */
  onValueChange?: (value: string | null) => void;
  /**
   * Element the content panel is rendered into. Pass one inside a themed subtree so the panel inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/**
 * A site navigation bar whose triggers open one shared panel of links. The panel resizes and slides
 * between items. Name it with `aria-label`.
 */
export const NavigationMenu = forwardRef<HTMLElement, NavigationMenuProps>(
  function NavigationMenu(props, ref) {
    const { value, defaultValue, onValueChange, container, className, children, ...rest } =
      useDefaults("NavigationMenu", props);
    return (
      <BaseNavigationMenu.Root
        ref={ref}
        className={cx("jp-navigation-menu", className)}
        {...(value !== undefined ? { value } : {})}
        {...(defaultValue !== undefined ? { defaultValue } : {})}
        onValueChange={(next) => onValueChange?.(next)}
        {...rest}
      >
        {children}
        <BaseNavigationMenu.Portal {...(container ? { container } : {})}>
          <BaseNavigationMenu.Positioner
            className="jp-navigation-menu__positioner"
            sideOffset={PANEL_OFFSET}
            collisionAvoidance={{ side: "none" }}
          >
            <BaseNavigationMenu.Popup className="jp-navigation-menu__popup">
              <BaseNavigationMenu.Viewport className="jp-navigation-menu__viewport" />
            </BaseNavigationMenu.Popup>
          </BaseNavigationMenu.Positioner>
        </BaseNavigationMenu.Portal>
      </BaseNavigationMenu.Root>
    );
  },
);

export interface NavigationMenuListProps extends ComponentPropsWithoutRef<"ul"> {}

/** The row of NavigationMenuItems. */
export const NavigationMenuList = forwardRef<HTMLUListElement, NavigationMenuListProps>(
  function NavigationMenuList({ className, ...rest }, ref) {
    return (
      <BaseNavigationMenu.List
        ref={ref}
        className={cx("jp-navigation-menu__list", className)}
        {...rest}
      />
    );
  },
);

export interface NavigationMenuItemProps extends ComponentPropsWithoutRef<"li"> {
  /** Identifies the item in `value` and `onValueChange`. Generated when omitted. */
  value?: string;
}

/** One entry in the bar: a trigger with its content, or a plain NavigationMenuLink. */
export const NavigationMenuItem = forwardRef<HTMLLIElement, NavigationMenuItemProps>(
  function NavigationMenuItem({ className, ...rest }, ref) {
    return (
      <BaseNavigationMenu.Item
        ref={ref}
        className={cx("jp-navigation-menu__item", className)}
        {...rest}
      />
    );
  },
);

export interface NavigationMenuTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** Replace the rendered `<button>`. */
  render?: useRender.RenderProp;
}

/** The bar button that opens its item's NavigationMenuContent. */
export const NavigationMenuTrigger = forwardRef<HTMLButtonElement, NavigationMenuTriggerProps>(
  function NavigationMenuTrigger({ className, children, ...rest }, ref) {
    return (
      <BaseNavigationMenu.Trigger
        ref={ref}
        className={cx("jp-navigation-menu__trigger", className)}
        {...(rest as object)}
      >
        {children}
        <BaseNavigationMenu.Icon className="jp-navigation-menu__icon">
          <ChevronDownIcon />
        </BaseNavigationMenu.Icon>
      </BaseNavigationMenu.Trigger>
    );
  },
);

export interface NavigationMenuContentProps extends ComponentPropsWithoutRef<"div"> {}

/**
 * The panel shown while its trigger is open. A row that lays out NavigationMenuGrid and
 * NavigationMenuFeatured side by side.
 */
export const NavigationMenuContent = forwardRef<HTMLDivElement, NavigationMenuContentProps>(
  function NavigationMenuContent({ className, ...rest }, ref) {
    return (
      <BaseNavigationMenu.Content
        ref={ref}
        className={cx("jp-navigation-menu__content", className)}
        {...rest}
      />
    );
  },
);

export interface NavigationMenuLinkProps extends ComponentPropsWithoutRef<"a"> {
  /** Second line under the link text; use it to say what the destination holds. */
  description?: ReactNode;
  /**
   * `card` suits links inside a panel; `bar` styles a top-level link like a trigger.
   * @default "card"
   */
  variant?: "card" | "bar";
  /** Marks the link as the current page: sets `aria-current="page"` and the active style. */
  active?: boolean;
  /**
   * Whether activating the link closes the open panel.
   * @default true
   */
  closeOnClick?: boolean;
  /** Replace the rendered `<a>`, e.g. `render={<RouterLink to="/pricing" />}`. */
  render?: useRender.RenderProp;
}

/** A link in the bar or in a panel. Renders an `<a>` unless `render` swaps in a router link. */
export const NavigationMenuLink = forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(
  function NavigationMenuLink(
    { description, variant = "card", className, children, ...rest },
    ref,
  ) {
    return (
      <BaseNavigationMenu.Link
        ref={ref}
        className={cx("jp-navigation-menu__link", className)}
        data-variant={variant}
        {...(rest as object)}
      >
        <span className="jp-navigation-menu__link-title">{children}</span>
        {description ? (
          <span className="jp-navigation-menu__link-description">{description}</span>
        ) : null}
      </BaseNavigationMenu.Link>
    );
  },
);

export interface NavigationMenuGridProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Number of equal-width columns. Collapses to one column on narrow screens.
   * @default 2
   */
  columns?: 1 | 2 | 3;
}

/** Lays NavigationMenuLinks or NavigationMenuGroups out in columns. */
export const NavigationMenuGrid = forwardRef<HTMLDivElement, NavigationMenuGridProps>(
  function NavigationMenuGrid({ columns = 2, className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cx("jp-navigation-menu__grid", className)}
        data-columns={columns}
        {...rest}
      />
    );
  },
);

export interface NavigationMenuGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** Heading shown above the group's links. It also names the group. */
  heading: ReactNode;
}

/** A titled set of links inside a NavigationMenuGrid. */
export const NavigationMenuGroup = forwardRef<HTMLDivElement, NavigationMenuGroupProps>(
  function NavigationMenuGroup({ heading, className, children, ...rest }, ref) {
    const headingId = useId();
    return (
      // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form-control semantics; role=group is the intended grouping.
      <div
        ref={ref}
        role="group"
        aria-labelledby={headingId}
        className={cx("jp-navigation-menu__group", className)}
        {...rest}
      >
        <span id={headingId} className="jp-navigation-menu__group-heading">
          {heading}
        </span>
        {children}
      </div>
    );
  },
);

export interface NavigationMenuFeaturedProps extends ComponentPropsWithoutRef<"a"> {
  /** Illustration or image shown above the text. Decorative: give images an empty `alt`. */
  visual?: ReactNode;
  /** Supporting text under the title. */
  description?: ReactNode;
  /** Replace the rendered `<a>`, e.g. `render={<RouterLink to="/launch" />}`. */
  render?: useRender.RenderProp;
}

/** A highlighted card for the panel, such as a launch or a guide. The children are its title. */
export const NavigationMenuFeatured = forwardRef<HTMLAnchorElement, NavigationMenuFeaturedProps>(
  function NavigationMenuFeatured({ visual, description, className, children, ...rest }, ref) {
    return (
      <BaseNavigationMenu.Link
        ref={ref}
        className={cx("jp-navigation-menu__featured", className)}
        {...(rest as object)}
      >
        {visual ? <span className="jp-navigation-menu__featured-visual">{visual}</span> : null}
        <span className="jp-navigation-menu__link-title">{children}</span>
        {description ? (
          <span className="jp-navigation-menu__link-description">{description}</span>
        ) : null}
      </BaseNavigationMenu.Link>
    );
  },
);
