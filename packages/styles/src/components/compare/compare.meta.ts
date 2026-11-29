import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Compare",
  category: "media",
  description:
    "A before/after comparison: two pieces of media stacked, with a draggable divider that reveals one or the other. Works sideways or top to bottom.",
  parts: ["Compare"],
  a11y: [
    'The divider is a `slider` with `aria-valuemin` 0, `aria-valuemax` 100, `aria-valuenow` and `aria-orientation`. Its name comes from `label`; say what is compared, e.g. "Kitchen before and after renovation".',
    'Arrow keys move it by `step`, Page Up and Page Down by `largeStep`, Home shows all of the "after" media and End all of the "before" media. In right-to-left layouts ArrowLeft and ArrowRight swap.',
    '`aria-valuetext` reads "40% before, 60% after". Translate it with `beforeLabel` and `afterLabel`, or replace the whole sentence with `valueText`.',
    "Dragging uses pointer events and works for mouse, touch and pen; every drag action is also available on the keyboard.",
    "Both pieces of media stay in the accessibility tree: give each image its own alt text describing that state. The divider position does not hide either from screen readers.",
  ],
  cssVars: {
    "--jp-compare-radius": "Corner radius. Defaults to --jp-radius-md.",
    "--jp-compare-position":
      "Divider position as a percentage. Set by `value`; override only for static layouts.",
    "--jp-compare-ratio": "Width divided by height. Set by the `ratio` prop.",
  },
  usage: {
    do: [
      "Use two images of identical framing so the divider reveals a clean difference.",
      'Describe each image\'s state in its alt text: "Kitchen before", "Kitchen after".',
    ],
    dont: [
      "Don't use Compare for images that differ in size or framing.",
      "Don't hide important content under the divider handle.",
    ],
  },
  related: ["Image", "Slider"],
});
