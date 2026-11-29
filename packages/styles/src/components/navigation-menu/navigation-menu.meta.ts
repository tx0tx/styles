import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "NavigationMenu",
  category: "navigation",
  description:
    "A site navigation bar whose triggers open one shared mega-menu panel. The panel animates its size as you move between items and can hold link grids, titled groups and a featured card.",
  parts: [
    "NavigationMenu",
    "NavigationMenuList",
    "NavigationMenuItem",
    "NavigationMenuTrigger",
    "NavigationMenuContent",
    "NavigationMenuLink",
    "NavigationMenuGrid",
    "NavigationMenuGroup",
    "NavigationMenuFeatured",
  ],
  a11y: [
    "Renders a nav landmark: give it an `aria-label` such as Main, especially when the page has more than one nav.",
    "Triggers are buttons with aria-expanded. Enter, Space or ArrowDown opens the panel; Tab moves into its links in order, and Escape closes it and returns focus to the trigger.",
    "Panel contents are ordinary links, so they are reachable by Tab and announced as links. Use `active` to set aria-current on the current page.",
    "Hovering a trigger opens the panel, but nothing is hover-only: every link is also reachable by keyboard and touch.",
    "NavigationMenuGroup is a labelled group named by its heading.",
    "Motion between panels respects reduced-motion settings through the global duration cut.",
  ],
  cssVars: {
    "--jp-navigation-menu-radius":
      "Corner radius of triggers and the panel. Defaults to --jp-radius-md for triggers and --jp-radius-lg for the panel.",
  },
  usage: {
    do: [
      "Pass your router's link through `render` on NavigationMenuLink for client-side navigation.",
      "Keep each panel to a handful of links; group longer lists with NavigationMenuGroup.",
      "Give every NavigationMenuLink a `description` when the title alone is ambiguous.",
    ],
    dont: [
      "Don't use it for in-app commands; use Menu or Menubar.",
      "Don't put forms or controls inside a panel.",
      "Don't hide the only route to a page inside a panel without a fallback elsewhere.",
    ],
  },
  related: ["Menu", "Menubar", "Tabs", "Link"],
});
