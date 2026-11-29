"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  useContext,
  useMemo,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { MenuIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../drawer/drawer.tsx";
import { IconButton } from "../icon-button/icon-button.tsx";

interface NavbarContextValue {
  closeMenu: () => void;
}

const NavbarContext = createContext<NavbarContextValue>({ closeMenu: () => {} });

export interface NavbarProps extends ComponentPropsWithoutRef<"header"> {
  /**
   * Keeps the bar pinned to the top of the viewport while the page scrolls.
   * @default false
   */
  sticky?: boolean;
  /**
   * Viewport width below which NavbarNav collapses into a drawer opened by NavbarMenuToggle.
   * @default "md"
   */
  collapseBelow?: "sm" | "md" | "lg";
  /** Controlled open state of the mobile menu drawer. */
  menuOpen?: boolean;
  /**
   * Initial open state of the mobile menu drawer when uncontrolled.
   * @default false
   */
  defaultMenuOpen?: boolean;
  /** Called when the mobile menu drawer opens or closes. */
  onMenuOpenChange?: (open: boolean) => void;
}

/** The top bar of an app or site: brand, navigation and actions. Its navigation collapses into a Drawer on small screens. */
export const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar(props, ref) {
  const {
    sticky = false,
    collapseBelow = "md",
    menuOpen,
    defaultMenuOpen = false,
    onMenuOpenChange,
    className,
    children,
    ...rest
  } = useDefaults("Navbar", props);
  const [open, setOpen] = useControllableState({
    value: menuOpen,
    defaultValue: defaultMenuOpen,
    onChange: onMenuOpenChange,
  });
  const context = useMemo(() => ({ closeMenu: () => setOpen(false) }), [setOpen]);

  return (
    <NavbarContext.Provider value={context}>
      <Drawer open={open} onOpenChange={setOpen} side="start">
        <header
          ref={ref}
          className={cx("jp-navbar", className)}
          data-sticky={sticky ? "" : undefined}
          data-collapse={collapseBelow}
          {...rest}
        >
          {children}
        </header>
      </Drawer>
    </NavbarContext.Provider>
  );
});

export interface NavbarBrandProps extends ComponentPropsWithoutRef<"a"> {
  /** Replace the rendered element, e.g. `render={<RouterLink to="/" />}`. */
  render?: useRender.RenderProp;
}

/** The logo or product name, usually a link to the home page. */
export const NavbarBrand = forwardRef<HTMLAnchorElement, NavbarBrandProps>(function NavbarBrand(
  { render, ...rest },
  ref,
) {
  return useRender({
    render,
    ref,
    defaultTagName: "a",
    props: mergeProps<"a">({ className: "jp-navbar__brand" }, rest),
  });
});

export interface NavbarNavProps extends ComponentPropsWithoutRef<"nav"> {
  /**
   * Accessible name of the navigation landmark, shown to screen readers. Translate it with the rest of the UI.
   * @default "Main"
   */
  "aria-label"?: string;
  /** NavbarItem elements. They render once in the bar and once in the mobile drawer. */
  children?: ReactNode;
  /**
   * Title of the mobile drawer. Translate it with the rest of the UI.
   * @default "Menu"
   */
  menuTitle?: string;
  /**
   * Accessible name of the mobile drawer's close button. Translate it with the rest of the UI.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Element the mobile drawer is rendered into. Pass one inside a themed subtree so the drawer inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The navigation landmark. Inline in the bar on wide screens, inside a Drawer on small ones. */
export const NavbarNav = forwardRef<HTMLElement, NavbarNavProps>(function NavbarNav(
  {
    "aria-label": ariaLabel = "Main",
    menuTitle = "Menu",
    closeLabel = "Close",
    container,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <>
      <nav ref={ref} className={cx("jp-navbar__nav", className)} aria-label={ariaLabel} {...rest}>
        <ul className="jp-navbar__list">{children}</ul>
      </nav>
      <DrawerContent
        size="sm"
        closeLabel={closeLabel}
        {...(container !== undefined ? { container } : {})}
      >
        <DrawerHeader>
          <DrawerTitle>{menuTitle}</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <nav className="jp-navbar__menu" aria-label={ariaLabel}>
            <ul className="jp-navbar__list" data-orientation="vertical">
              {children}
            </ul>
          </nav>
        </DrawerBody>
      </DrawerContent>
    </>
  );
});

export interface NavbarItemProps extends ComponentPropsWithoutRef<"a"> {
  /**
   * Marks the link for the page the user is on: sets `aria-current="page"` and the active style.
   * @default false
   */
  current?: boolean;
  /** Replace the rendered element, e.g. `render={<RouterLink to="/pricing" />}`. */
  render?: useRender.RenderProp;
}

/** One link in the bar. Pass `current` for the page being shown; it never reads the URL itself. */
export const NavbarItem = forwardRef<HTMLAnchorElement, NavbarItemProps>(function NavbarItem(
  { current = false, render, onClick, ...rest },
  ref,
) {
  const { closeMenu } = useContext(NavbarContext);
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    closeMenu();
  };
  const link = useRender({
    render,
    ref,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: "jp-navbar__link",
        "aria-current": current ? "page" : undefined,
        onClick: handleClick,
      },
      rest,
    ),
  });
  return <li className="jp-navbar__item">{link}</li>;
});

export interface NavbarActionsProps extends ComponentPropsWithoutRef<"div"> {}

/** Buttons and controls aligned to the end of the bar, such as a theme toggle or a sign-in button. */
export const NavbarActions = forwardRef<HTMLDivElement, NavbarActionsProps>(function NavbarActions(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-navbar__actions", className)} {...rest} />;
});

export interface NavbarMenuToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "aria-label"> {
  /**
   * Accessible name of the button. Translate it with the rest of the UI.
   * @default "Menu"
   */
  label?: string;
}

/** The hamburger button that opens the mobile menu. It only shows below the collapse breakpoint. */
export const NavbarMenuToggle = forwardRef<HTMLButtonElement, NavbarMenuToggleProps>(
  function NavbarMenuToggle({ label = "Menu", className, ...rest }, ref) {
    return (
      <DrawerTrigger
        ref={ref}
        className={cx("jp-navbar__toggle", className)}
        render={
          <IconButton aria-label={label}>
            <MenuIcon />
          </IconButton>
        }
        {...rest}
      />
    );
  },
);
