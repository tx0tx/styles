import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ScrollArea",
  category: "layout",
  description:
    "A bordered, fixed-size region whose overflowing content scrolls natively with styled scrollbars. Use it for long lists, logs and code samples inside a bounded layout.",
  parts: ["ScrollArea"],
  a11y: [
    "The viewport is focusable (tabindex 0), so keyboard users can scroll it with the arrow, Page Up/Down, Home and End keys.",
    "Pass `aria-label` or `aria-labelledby` to expose the viewport as a named region; without one it has no role.",
    "Scrolling is native, so touch, wheel and assistive-technology scrolling work unchanged. Scrollbars fade out when idle but the content stays reachable.",
  ],
  cssVars: {
    "--jp-scroll-area-radius": "Corner radius. Defaults to --jp-radius-md.",
    "--jp-scroll-area-padding": "Padding around the scrolled content. Defaults to --jp-space-3.",
  },
  usage: {
    do: [
      "Give the ScrollArea a height (or max-height) so there is something to overflow.",
      "Label it when it holds a distinct region such as a log or a list of results.",
    ],
    dont: ["Don't nest scroll areas; it traps wheel and keyboard scrolling."],
  },
  related: ["Card", "Stack"],
  playground: {
    props: { style: { blockSize: "8rem", maxInlineSize: "20rem" }, "aria-label": "Notes" },
    children: "Scrollable content. Add enough text for this region to overflow its height.",
  },
});
