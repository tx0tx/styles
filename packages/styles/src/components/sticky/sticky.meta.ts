import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Sticky",
  category: "layout",
  description:
    "Pins its content to the top of the viewport while the page scrolls and flags when it is pinned with a `data-stuck` attribute, for styling such as a shadow or border.",
  parts: ["Sticky"],
  a11y: [
    "Sticky is purely visual positioning; DOM order, focus order and reading order are unchanged.",
    "Pinned content can cover focused elements beneath it. Use `scroll-padding-top` on the scroll container so focus and anchor jumps stay visible.",
    "The sentinel used to detect the stuck state is hidden from assistive technology.",
  ],
  cssVars: {
    "--jp-sticky-offset": "Distance from the top at which the element sticks. Set by `offset`.",
  },
  usage: {
    do: [
      "Give the background of pinned content an opaque colour so scrolling content doesn't show through.",
      "Style the stuck state with `[data-stuck]`, e.g. add a bottom border.",
    ],
    dont: [
      "Don't place Sticky inside a parent with `overflow: hidden`; sticking only works against the nearest scrolling ancestor.",
      "Don't pin tall content; it hides the page on small screens.",
    ],
  },
  related: ["PageHeader", "ScrollArea"],
  playground: { children: "Pinned content" },
});
