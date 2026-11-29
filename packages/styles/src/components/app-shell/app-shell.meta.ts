import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "AppShell",
  category: "layout",
  description:
    "The page frame for an application: a sticky header, an independently scrolling sidebar, the main content, an optional aside and a footer, with a skip link wired to the main content. It has no client code, so it renders in server components.",
  parts: [
    "AppShell",
    "AppShellHeader",
    "AppShellSidebar",
    "AppShellMain",
    "AppShellAside",
    "AppShellFooter",
  ],
  a11y: [
    "Landmarks come from what you put inside: a Navbar is the banner (<header>), AppShellMain is <main>, AppShellAside is <aside>, a Footer is contentinfo, and a Sidebar is a named <nav>. AppShellHeader, AppShellSidebar and AppShellFooter are plain wrappers so landmarks are never nested.",
    "A SkipLink is rendered first and points at AppShellMain, which has `tabIndex={-1}` so focus really moves there. Change `mainId` and the `id` of AppShellMain together.",
    "Give AppShellAside an `aria-label`, and give the Navbar and Sidebar navigation landmarks different names so they can be told apart.",
    "The sidebar column scrolls on its own, so it must stay reachable by keyboard: its links are in the normal tab order, after the header.",
    "Below the medium breakpoint the sidebar column is hidden and the Sidebar renders as a Drawer, opened from a button you place in the header.",
  ],
  cssVars: {
    "--jp-app-shell-header-height":
      "Height of the sticky header, used to offset the sidebar and aside. Defaults to --jp-space-16, matching Navbar.",
    "--jp-app-shell-aside-width": "Width of the aside column. Defaults to 16rem.",
  },
  usage: {
    do: [
      "Use one AppShell per page, at the root of the app's layout.",
      "Set `--jp-app-shell-header-height` if your header is not the default Navbar height.",
      "Put page content in AppShellMain and keep one <h1> there.",
    ],
    dont: [
      "Don't add another <main> or <header> inside; the shell already provides the structure.",
      "Don't use it for marketing pages with no persistent navigation; a Navbar, Container and Footer are enough.",
    ],
  },
  related: ["Navbar", "Sidebar", "Footer", "SkipLink", "Container"],
});
