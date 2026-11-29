import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Pagination",
  category: "navigation",
  description:
    'Moves between pages of a long list. Numbered controls collapse long ranges into ellipses; a compact variant shows "Page 3 of 12". Use buttons with `onPageChange`, or real links with `getHref`.',
  parts: ["Pagination"],
  a11y: [
    'Renders a <nav> named by `aria-label` (default "Pagination") with the controls in a list.',
    'The current page has `aria-current="page"`. Each number is named by `pageLabel` ("Page 3"), so the name still says what it does when the page number is read alone.',
    "Previous and next (and first and last) are icon-only controls named by `previousLabel`, `nextLabel`, `firstLabel` and `lastLabel`. At the ends they are disabled: native buttons in button mode, `aria-disabled` links in link mode.",
    "Ellipses are `aria-hidden` and not focusable.",
    "In link mode every control is a real anchor with an `href` from `getHref`, so middle-click, copy link and crawling work. Pass `renderLink` to use your router's link component.",
    "The compact summary is plain text from `summaryLabel`; it is not a live region, so announce page changes yourself if the list updates in place.",
  ],
  usage: {
    do: [
      "Use link mode (`getHref`) when each page has its own URL, so pages can be shared and indexed.",
      "Control `page` when it lives in the URL or in query state; leave it uncontrolled for local lists.",
      "Use `compact` when the container is narrow, such as a card footer or a mobile view.",
    ],
    dont: [
      "Don't use pagination for infinite or unbounded lists; use a Load more button.",
      "Don't hide the controls when there is only one page without telling users how many results there are.",
    ],
  },
  related: ["Breadcrumbs", "Button", "Stepper"],
  playground: { props: { count: 12, defaultPage: 3, size: "md" } },
});
