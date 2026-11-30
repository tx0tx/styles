import type { RecipeMeta } from "../internal/define.ts";

export default [
  {
    slug: "dashboard",
    title: "Dashboard",
    description:
      "An app shell with sidebar navigation, four key figures and a table of recent orders.",
  },
  {
    slug: "landing-page",
    title: "Landing page",
    description:
      "A product page with a hero, three-column features, monthly or yearly pricing, questions and a closing call to action.",
  },
  {
    slug: "resource-list",
    title: "Resource list",
    description:
      "A searchable, filterable table of records with status badges, owners, an empty result and paging.",
  },
  {
    slug: "settings",
    title: "Settings",
    description:
      "Profile, notification and account settings in three cards, with a confirmed account deletion.",
  },
  {
    slug: "sign-in",
    title: "Sign in",
    description:
      "A centred sign-in page with validation on submit, an error summary and recovery links.",
  },
] satisfies RecipeMeta[];
