import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Breadcrumbs",
  category: "navigation",
  description:
    "Shows where the current page sits in the site hierarchy, with a link back to every level. When the path is longer than `maxItems`, the middle levels collapse into an ellipsis menu.",
  parts: ["Breadcrumbs", "BreadcrumbItem"],
  a11y: [
    'Renders a <nav> named by `aria-label` (default "Breadcrumb") containing an ordered list, so screen readers announce the position in the list.',
    "Separators are drawn from `separator` inside `aria-hidden` elements, so they are never read out.",
    'Mark the last item `current`: it gets `aria-current="page"` and, without an `href`, renders as text rather than a link to itself.',
    "The ellipsis is a button named by `ellipsisLabel`, opening a popover that holds the hidden links in order. Escape closes it and returns focus to the button.",
    "BreadcrumbItem accepts `render`, so a router link keeps client-side navigation.",
  ],
  cssVars: {
    "--jp-breadcrumbs-radius":
      "Corner radius of links and the ellipsis button. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: [
      "Start at the top of the site and end with the current page.",
      "Use breadcrumbs for hierarchies at least three levels deep.",
      "Keep each label short; it is repeated in the page title.",
    ],
    dont: [
      "Don't use breadcrumbs as the only navigation; they are a secondary aid.",
      "Don't show them on top-level pages, where they would hold a single item.",
    ],
  },
  related: ["PageHeader", "Navbar", "Pagination"],
  playground: { props: { maxItems: 4 } },
});
