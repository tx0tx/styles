import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Sidebar",
  category: "navigation",
  description:
    "Vertical app navigation with grouped sections, icons, badges and nested items. It collapses to an icon-only rail with tooltips, and below the medium breakpoint it renders inside a Drawer.",
  parts: [
    "Sidebar",
    "SidebarHeader",
    "SidebarToggle",
    "SidebarSection",
    "SidebarItem",
    "SidebarFooter",
  ],
  a11y: [
    'Sidebar is a <nav> named by `aria-label` (default "Sidebar"). Give it a unique name when the page has other navigation landmarks.',
    'The current page is marked with `aria-current="page"` from the `current` prop on SidebarItem; the component never inspects the URL.',
    "While collapsed, each label stays in the DOM, visually hidden, so every link keeps its accessible name, and a tooltip shows the label on hover and keyboard focus.",
    "SidebarToggle has `aria-expanded` and swaps its accessible name between `collapseLabel` and `expandLabel`.",
    "A collapsible SidebarSection title and a SidebarItem with `items` are buttons with `aria-expanded`; Enter and Space fold them.",
    "Choosing a SidebarItem with children folds its list; with the sidebar collapsed it first widens the sidebar so the nested items are visible.",
    "On small screens the sidebar is a modal Drawer titled by `mobileTitle`: focus is trapped, Escape closes it and focus returns to whatever opened it. It has no trigger of its own; open it with `mobileOpen` from a button in your header.",
    "SidebarItem accepts `render`, so a router link keeps client-side navigation.",
  ],
  cssVars: {
    "--jp-sidebar-width": "Width while expanded. Defaults to 16rem.",
    "--jp-sidebar-collapsed-width": "Width while collapsed. Defaults to --jp-space-16.",
    "--jp-sidebar-radius": "Corner radius of items and group titles. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use a Sidebar for apps with more than five or six destinations or two levels of navigation.",
      "Put every SidebarItem inside a SidebarSection, including in the footer; the section supplies the list.",
      "Give every SidebarItem an icon so the collapsed rail stays usable.",
      "Control `collapsed` and persist it yourself if the choice should survive reloads.",
    ],
    dont: [
      "Don't nest items more than one level deep.",
      "Don't use `collapsible` on a section with only two or three items; the folding costs more than it saves.",
      "Don't use it for a handful of marketing links; use Navbar.",
    ],
  },
  related: ["AppShell", "Navbar", "Drawer", "Tooltip"],
  playground: { props: { collapsed: false, "aria-label": "Workspace" } },
});
