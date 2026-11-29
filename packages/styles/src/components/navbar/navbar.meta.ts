import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Navbar",
  category: "navigation",
  description:
    "The top bar of an app or site with a brand, navigation links and actions. Below a breakpoint the links collapse into a Drawer opened by a menu button.",
  parts: ["Navbar", "NavbarBrand", "NavbarNav", "NavbarItem", "NavbarActions", "NavbarMenuToggle"],
  a11y: [
    "Navbar renders a <header>, the page's banner landmark. Inside AppShell the Navbar supplies it; do not nest another <header> around it.",
    'NavbarNav is a <nav> named by `aria-label` (default "Main"). Give it a name that is unique if the page has other navigation landmarks.',
    'The current page is marked with `aria-current="page"` from the `current` prop on NavbarItem; the component never inspects the URL.',
    "NavbarMenuToggle is a button with `aria-expanded` and an accessible name from `label`. The drawer it opens is a modal dialog titled by `menuTitle`, closes on Escape and returns focus to the toggle.",
    "Choosing a link in the drawer closes it, so a client-side route change does not leave the menu covering the page.",
    "NavbarItem accepts `render`, so a router link keeps client-side navigation, prefetching and its own active handling.",
  ],
  cssVars: {
    "--jp-navbar-height": "Minimum height of the bar. Defaults to --jp-space-16.",
    "--jp-navbar-radius": "Corner radius of links and the brand. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Put NavbarBrand first, NavbarNav next, then NavbarActions, then NavbarMenuToggle.",
      "Always include a NavbarMenuToggle when NavbarNav has links; it is hidden until the bar collapses.",
      "Use `sticky` for apps where the bar should stay in view.",
    ],
    dont: [
      "Don't put more than about six top-level links in the bar; use a Sidebar for deeper navigation.",
      "Don't wrap the Navbar in another <header>; that would create two banner landmarks.",
    ],
  },
  related: ["Sidebar", "AppShell", "Drawer", "SubNav"],
  playground: { props: { sticky: false, collapseBelow: "md" } },
});
