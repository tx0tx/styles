"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  cloneElement,
  createContext,
  forwardRef,
  type ReactNode,
  type Ref,
  useContext,
  useId,
  useMemo,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { useMediaQuery } from "../../hooks/use-media-query.ts";
import { cx } from "../../internal/cx.ts";
import { ChevronDownIcon, ChevronsLeftIcon, ChevronsRightIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "../drawer/drawer.tsx";
import { IconButton } from "../icon-button/icon-button.tsx";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip.tsx";

/** Repeats --jp-breakpoint-md: media queries cannot read custom properties. */
const MOBILE_QUERY = "(width < 48rem)";

interface SidebarContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  /** Closes the drawer after a link is chosen on small screens; does nothing otherwise. */
  navigated: () => void;
  container: HTMLElement | null | undefined;
}

const SidebarContext = createContext<SidebarContextValue>({
  collapsed: false,
  setCollapsed: () => {},
  navigated: () => {},
  container: undefined,
});

export interface SidebarProps extends ComponentPropsWithoutRef<"nav"> {
  /**
   * Accessible name of the navigation landmark. Translate it with the rest of the UI.
   * @default "Sidebar"
   */
  "aria-label"?: string;
  /** Controlled collapsed (icon-only) state. */
  collapsed?: boolean;
  /**
   * Initial collapsed state when uncontrolled.
   * @default false
   */
  defaultCollapsed?: boolean;
  /** Called when the sidebar collapses or expands. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * Controlled open state of the drawer the sidebar becomes below the medium breakpoint. The
   * drawer has no trigger of its own: open it from your header with this prop.
   */
  mobileOpen?: boolean;
  /**
   * Initial open state of the mobile drawer when uncontrolled.
   * @default false
   */
  defaultMobileOpen?: boolean;
  /** Called when the mobile drawer opens or closes. */
  onMobileOpenChange?: (open: boolean) => void;
  /**
   * Title of the mobile drawer. Translate it with the rest of the UI.
   * @default "Navigation"
   */
  mobileTitle?: string;
  /**
   * Accessible name of the mobile drawer's close button. Translate it with the rest of the UI.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Element the mobile drawer and the collapsed-state tooltips are rendered into. Pass one inside a themed subtree so they inherit that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Vertical app navigation with an icon-only collapsed state. Below the medium breakpoint it renders inside a Drawer. */
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(props, ref) {
  const {
    "aria-label": ariaLabel = "Sidebar",
    collapsed: collapsedProp,
    defaultCollapsed = false,
    onCollapsedChange,
    mobileOpen,
    defaultMobileOpen = false,
    onMobileOpenChange,
    mobileTitle = "Navigation",
    closeLabel = "Close",
    container,
    className,
    children,
    ...rest
  } = useDefaults("Sidebar", props);
  const [collapsedState, setCollapsed] = useControllableState({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const [open, setOpen] = useControllableState({
    value: mobileOpen,
    defaultValue: defaultMobileOpen,
    onChange: onMobileOpenChange,
  });
  const mobile = useMediaQuery(MOBILE_QUERY);
  const collapsed = collapsedState && !mobile;
  const context = useMemo<SidebarContextValue>(
    () => ({
      collapsed,
      setCollapsed,
      navigated: () => {
        if (mobile) setOpen(false);
      },
      container,
    }),
    [collapsed, setCollapsed, mobile, setOpen, container],
  );

  const nav = (
    <nav
      ref={ref}
      className={cx("jp-sidebar", className)}
      aria-label={ariaLabel}
      data-collapsed={collapsed ? "" : undefined}
      data-mobile={mobile ? "" : undefined}
      {...rest}
    >
      {children}
    </nav>
  );

  return (
    <SidebarContext.Provider value={context}>
      {mobile ? (
        <Drawer open={open} onOpenChange={setOpen} side="start">
          <DrawerContent
            size="sm"
            closeLabel={closeLabel}
            {...(container !== undefined ? { container } : {})}
          >
            <DrawerHeader>
              <DrawerTitle>{mobileTitle}</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>{nav}</DrawerBody>
          </DrawerContent>
        </Drawer>
      ) : (
        nav
      )}
    </SidebarContext.Provider>
  );
});

export interface SidebarHeaderProps extends ComponentPropsWithoutRef<"div"> {}

/** The top of the sidebar: a logo, a workspace switcher and a SidebarToggle. */
export const SidebarHeader = forwardRef<HTMLDivElement, SidebarHeaderProps>(function SidebarHeader(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-sidebar__header", className)} {...rest} />;
});

export interface SidebarToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "aria-label"> {
  /**
   * Accessible name while the sidebar is expanded. Translate it with the rest of the UI.
   * @default "Collapse sidebar"
   */
  collapseLabel?: string;
  /**
   * Accessible name while the sidebar is collapsed. Translate it with the rest of the UI.
   * @default "Expand sidebar"
   */
  expandLabel?: string;
}

/** A button that collapses and expands the sidebar. Place it in SidebarHeader. It is hidden in the mobile drawer. */
export const SidebarToggle = forwardRef<HTMLButtonElement, SidebarToggleProps>(
  function SidebarToggle(
    {
      collapseLabel = "Collapse sidebar",
      expandLabel = "Expand sidebar",
      className,
      onClick,
      ...rest
    },
    ref,
  ) {
    const { collapsed, setCollapsed } = useContext(SidebarContext);
    return (
      <IconButton
        ref={ref}
        size="sm"
        tone="neutral"
        className={cx("jp-sidebar__toggle", className)}
        aria-label={collapsed ? expandLabel : collapseLabel}
        aria-expanded={!collapsed}
        onClick={(event) => {
          onClick?.(event);
          setCollapsed(!collapsed);
        }}
        {...rest}
      >
        {collapsed ? <ChevronsRightIcon /> : <ChevronsLeftIcon />}
      </IconButton>
    );
  },
);

export interface SidebarSectionProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** Group title shown above the items. It is hidden while the sidebar is collapsed. */
  title?: ReactNode;
  /**
   * Lets the user fold the group by pressing its title. Groups stay open while the sidebar is collapsed.
   * @default false
   */
  collapsible?: boolean;
  /** Controlled open state of a collapsible group. */
  open?: boolean;
  /**
   * Initial open state of a collapsible group when uncontrolled.
   * @default true
   */
  defaultOpen?: boolean;
  /** Called when a collapsible group opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** SidebarItem elements. */
  children?: ReactNode;
}

/** A group of related items under an optional title. */
export const SidebarSection = forwardRef<HTMLDivElement, SidebarSectionProps>(
  function SidebarSection(
    {
      title,
      collapsible = false,
      open,
      defaultOpen = true,
      onOpenChange,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const { collapsed } = useContext(SidebarContext);
    const titleId = useId();
    const classes = cx("jp-sidebar__section", className);
    const [isOpen, setOpen] = useControllableState({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });

    if (title && collapsible) {
      return (
        // The same tree is kept while the sidebar collapses so the items inside do not remount and lose their state.
        <div ref={ref} className={classes} {...rest}>
          <Collapsible.Root open={collapsed || isOpen} onOpenChange={setOpen}>
            <Collapsible.Trigger className="jp-sidebar__title" data-collapsible="">
              {title}
              <ChevronDownIcon className="jp-sidebar__chevron" />
            </Collapsible.Trigger>
            <Collapsible.Panel>
              <ul className="jp-sidebar__list">{children}</ul>
            </Collapsible.Panel>
          </Collapsible.Root>
        </div>
      );
    }

    return (
      <div ref={ref} className={classes} {...rest}>
        {title ? (
          <div id={titleId} className="jp-sidebar__title">
            {title}
          </div>
        ) : null}
        <ul className="jp-sidebar__list" aria-labelledby={title ? titleId : undefined}>
          {children}
        </ul>
      </div>
    );
  },
);

export interface SidebarItemProps extends ComponentPropsWithoutRef<"a"> {
  /** The item's label. It stays available to screen readers and a tooltip while the sidebar is collapsed. */
  children?: ReactNode;
  /** Icon shown before the label. It is the only thing visible while the sidebar is collapsed. Hide it from assistive technology; the library icons already do. */
  icon?: ReactNode;
  /** Count or status shown at the end of the row, such as a Badge. */
  badge?: ReactNode;
  /**
   * Marks the link for the page the user is on: sets `aria-current="page"` and the active style.
   * @default false
   */
  current?: boolean;
  /**
   * Nested SidebarItem elements. With them the row becomes a button that folds the list: `href`,
   * `render` and `current` are ignored, so put `current` on the nested item.
   */
  items?: ReactNode;
  /** Controlled open state of the nested list. */
  open?: boolean;
  /**
   * Initial open state of the nested list when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called when the nested list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Replace the rendered element, e.g. `render={<RouterLink to="/inbox" />}`. */
  render?: useRender.RenderProp;
}

interface SidebarLinkProps extends ComponentPropsWithoutRef<"a"> {
  current: boolean;
  render: useRender.RenderProp | undefined;
}

/** The anchor itself, a component of its own so a Tooltip trigger can clone and merge props into it. */
const SidebarLink = forwardRef<HTMLAnchorElement, SidebarLinkProps>(function SidebarLink(
  { current, render, ...rest },
  ref,
) {
  return useRender({
    render,
    ref,
    defaultTagName: "a",
    props: mergeProps<"a">(
      { className: "jp-sidebar__link", "aria-current": current ? "page" : undefined },
      rest,
    ),
  });
});

/** One destination in the sidebar, with an optional icon, badge and nested items. */
export const SidebarItem = forwardRef<HTMLAnchorElement, SidebarItemProps>(function SidebarItem(
  {
    children,
    icon,
    badge,
    current = false,
    items,
    open,
    defaultOpen = false,
    onOpenChange,
    render,
    onClick,
    ...rest
  },
  ref,
) {
  const { collapsed, setCollapsed, navigated, container } = useContext(SidebarContext);
  const [expanded, setExpanded] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const content = (
    <>
      {icon ? <span className="jp-sidebar__icon">{icon}</span> : null}
      <span className="jp-sidebar__label">{children}</span>
      {badge ? <span className="jp-sidebar__badge">{badge}</span> : null}
      {items ? <ChevronDownIcon className="jp-sidebar__chevron" /> : null}
    </>
  );
  const trigger = items ? (
    <Collapsible.Trigger
      ref={ref as unknown as Ref<HTMLButtonElement>}
      className="jp-sidebar__link"
      {...(rest as object)}
    />
  ) : (
    <SidebarLink
      ref={ref}
      current={current}
      render={render}
      onClick={(event) => {
        onClick?.(event);
        navigated();
      }}
      {...rest}
    />
  );
  const row = collapsed ? (
    <Tooltip>
      <TooltipTrigger render={trigger}>{content}</TooltipTrigger>
      <TooltipContent side="inline-end" {...(container !== undefined ? { container } : {})}>
        {children}
      </TooltipContent>
    </Tooltip>
  ) : (
    cloneElement(trigger, undefined, content)
  );

  if (!items) return <li className="jp-sidebar__item">{row}</li>;
  return (
    <li className="jp-sidebar__item">
      <Collapsible.Root
        open={expanded}
        onOpenChange={(next) => {
          // A collapsed sidebar has no room for the nested list, so choosing the row widens it first.
          if (collapsed) setCollapsed(false);
          setExpanded(collapsed ? true : next);
        }}
      >
        {row}
        <Collapsible.Panel>
          <ul className="jp-sidebar__list jp-sidebar__nested">{items}</ul>
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  );
});

export interface SidebarFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** The bottom of the sidebar, kept at the end even when the items are short: an account menu or a help link. */
export const SidebarFooter = forwardRef<HTMLDivElement, SidebarFooterProps>(function SidebarFooter(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-sidebar__footer", className)} {...rest} />;
});
