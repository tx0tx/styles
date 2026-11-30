import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "BottomNav",
  category: "navigation",
  description:
    "A tab bar along the bottom of a small screen with an icon over a label for each of three to five top-level destinations. It pads for the device's safe area so it clears home indicators and notches.",
  parts: ["BottomNav", "BottomNavItem"],
  a11y: [
    'Renders a <nav> named by `aria-label` (default "Primary") with the items in a list. Name it differently from any other navigation landmark on the page.',
    "Every item shows a text label as well as an icon, so none relies on the icon being recognised. The icon is decorative.",
    'The current destination is marked with `aria-current="page"` from the `current` prop, with a colour and weight change; the component never inspects the URL.',
    "Items are links, so the bar is reached by Tab like any navigation, and each has a touch target at least as tall as --jp-bottom-nav-height.",
    "Safe-area padding uses env(safe-area-inset-*), which needs `viewport-fit=cover` in the page's viewport meta tag to take effect on notched devices.",
    "BottomNavItem accepts `render`, so a router link keeps client-side navigation.",
  ],
  cssVars: {
    "--jp-bottom-nav-height":
      "Minimum height of each tab, excluding the safe-area padding. Defaults to --jp-space-16.",
  },
  usage: {
    do: [
      "Use three to five destinations of equal importance.",
      "Use `showBelow` to hide the bar where a Navbar or Sidebar takes over.",
      "Add bottom padding equal to the bar's height to the page when `position` is `fixed`.",
    ],
    dont: [
      "Don't put actions in it; every item navigates.",
      "Don't use more than five items; move the rest into a More page.",
    ],
  },
  related: ["Navbar", "Sidebar", "Tabs"],
  playground: { props: { position: "sticky", showBelow: "always", "aria-label": "Primary" } },
});
