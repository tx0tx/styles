import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "TableOfContents",
  category: "navigation",
  description:
    "An in-page outline: links to the headings of the current page, nested by level, with the heading being read highlighted as the reader scrolls.",
  parts: ["TableOfContents"],
  a11y: [
    'Renders a <nav> named by `aria-label` (default "On this page") holding nested lists, so the hierarchy is announced.',
    'The highlighted entry has `aria-current="location"`, the value for a position within the current page, rather than `page`. The highlight never relies on colour alone: it adds a start border and a heavier weight.',
    "Scroll-spying uses IntersectionObserver in an effect only, so the server renders the list with nothing highlighted and hydration matches. Where IntersectionObserver is missing nothing is highlighted.",
    "Links are plain `#id` anchors: they work without script, and the target headings need matching `id`s. Activating one does not move the highlight itself; the observer does once the heading scrolls in.",
    "Pass `activeId` to drive the highlight yourself, for example from your own scroll logic; it then overrides scroll-spying.",
  ],
  cssVars: {
    "--jp-toc-radius": "Corner radius of links. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: [
      "Build `items` from the page's own h2 and h3 headings so it cannot drift from the content.",
      "Give every linked heading an `id`, and a `scroll-margin-top` if a sticky header covers it.",
      "Place it in AppShellAside or a sticky column beside the article.",
    ],
    dont: [
      "Don't list every heading level; two or three levels read best.",
      "Don't use it for site navigation between pages; use Sidebar or SubNav.",
    ],
  },
  related: ["AppShell", "Sidebar", "SubNav"],
});
