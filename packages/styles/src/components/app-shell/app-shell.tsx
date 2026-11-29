import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { SkipLink } from "../skip-link/skip-link.tsx";

/** Shared by AppShell's skip link and AppShellMain so the two agree without client-side context. */
const DEFAULT_MAIN_ID = "main-content";

export interface AppShellProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Renders a SkipLink before the header that jumps to the main content.
   * @default true
   */
  skipLink?: boolean;
  /**
   * Text of the skip link. Translate it with the rest of the UI.
   * @default "Skip to main content"
   */
  skipLinkLabel?: string;
  /**
   * `id` the skip link points at. Pass the same value as `id` on AppShellMain if you change it.
   * @default "main-content"
   */
  mainId?: string;
}

/** The page frame: a sticky header, an independently scrolling sidebar, the main content, an optional aside and a footer. */
export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  {
    skipLink = true,
    skipLinkLabel = "Skip to main content",
    mainId = DEFAULT_MAIN_ID,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <div ref={ref} className={cx("jp-app-shell", className)} {...rest}>
      {skipLink ? <SkipLink targetId={mainId}>{skipLinkLabel}</SkipLink> : null}
      {children}
    </div>
  );
});

export interface AppShellHeaderProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Keeps the header pinned to the top of the viewport while the main content scrolls.
   * @default true
   */
  sticky?: boolean;
}

/** The header row. Put a Navbar in it: the Navbar supplies the banner landmark. */
export const AppShellHeader = forwardRef<HTMLDivElement, AppShellHeaderProps>(
  function AppShellHeader({ sticky = true, className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cx("jp-app-shell__header", className)}
        data-sticky={sticky ? "" : undefined}
        {...rest}
      />
    );
  },
);

export interface AppShellSidebarProps extends ComponentPropsWithoutRef<"div"> {}

/** The sidebar column. It sticks below the header and scrolls on its own. Put a Sidebar in it; below the medium breakpoint the Sidebar becomes a drawer and this column disappears. */
export const AppShellSidebar = forwardRef<HTMLDivElement, AppShellSidebarProps>(
  function AppShellSidebar({ className, ...rest }, ref) {
    return <div ref={ref} className={cx("jp-app-shell__sidebar", className)} {...rest} />;
  },
);

export interface AppShellMainProps extends ComponentPropsWithoutRef<"main"> {}

/** The page's main landmark and the skip link's target. */
export const AppShellMain = forwardRef<HTMLElement, AppShellMainProps>(function AppShellMain(
  { id = DEFAULT_MAIN_ID, className, ...rest },
  ref,
) {
  return (
    <main
      ref={ref}
      id={id}
      tabIndex={-1}
      className={cx("jp-app-shell__main", className)}
      {...rest}
    />
  );
});

export interface AppShellAsideProps extends ComponentPropsWithoutRef<"aside"> {}

/** A complementary column beside the main content, such as a table of contents. Give it an `aria-label`. Below the large breakpoint it moves under the main content. */
export const AppShellAside = forwardRef<HTMLElement, AppShellAsideProps>(function AppShellAside(
  { className, ...rest },
  ref,
) {
  return <aside ref={ref} className={cx("jp-app-shell__aside", className)} {...rest} />;
});

export interface AppShellFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** The row under the content. Put a Footer in it: the Footer supplies the contentinfo landmark. */
export const AppShellFooter = forwardRef<HTMLDivElement, AppShellFooterProps>(
  function AppShellFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cx("jp-app-shell__footer", className)} {...rest} />;
  },
);
