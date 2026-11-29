import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "SubNav",
  category: "navigation",
  description:
    "Secondary navigation between the sections of one area, such as Overview, Members and Settings under a project header. It scrolls sideways when the links overflow and keeps the current link in view.",
  parts: ["SubNav", "SubNavItem"],
  a11y: [
    "SubNav is a <nav> and needs an `aria-label` that tells it apart from the page's other navigation landmarks.",
    "Items are links in the normal tab order, not a tablist: Tab moves between them and Enter follows the link. There is no arrow-key roving.",
    'The current section is marked with `aria-current="page"` from the `current` prop; the component never inspects the URL.',
    "The current link is scrolled into view when it changes, so it is visible on narrow screens without the user hunting for it.",
    "SubNavItem accepts `render`, so a router link keeps client-side navigation.",
  ],
  cssVars: {
    "--jp-sub-nav-radius": "Corner radius of links and the pill. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: [
      "Use SubNav when each section has its own URL and a full or routed page load.",
      "Use Tabs instead when the options switch panels of content on the same page, with the arrow-key tab pattern and no URL change.",
      "Place it directly under the PageHeader of the area it navigates.",
    ],
    dont: [
      "Don't use it for the app's primary navigation; use Navbar or Sidebar.",
      "Don't use Tabs and SubNav together on the same level; pick one.",
    ],
  },
  related: ["Tabs", "Navbar", "PageHeader"],
  playground: { props: { variant: "underline", "aria-label": "Project sections" } },
});
