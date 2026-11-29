import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "TagInput",
  category: "forms",
  description:
    "Collects free-text tags such as keywords, email addresses or recipients. Enter or a comma turns the typed text into a tag; pasting a list splits it into several.",
  parts: ["TagInput"],
  a11y: [
    "Needs a label: point a <label htmlFor> at the TagInput's `id`, or pass `aria-label`. The label names the text input.",
    "Enter or a comma adds a tag, Backspace in an empty input removes the last one, and every tag has its own remove button reachable with Tab and activated with Enter or Space.",
    "Remove buttons are named by `removeLabel`; translate it with the rest of the UI.",
    "Rejected tags (duplicate, over the limit, failing `validate`) are reported through `onReject`; show the reason as text linked with aria-describedby, not by colour alone.",
    "`invalid` sets aria-invalid on the input.",
  ],
  cssVars: {
    "--jp-tag-input-radius": "Corner radius of the box. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use `validate` for formats such as email addresses, and explain rejections through `onReject`.",
      "Set `maxTags` when the backend limits the list.",
    ],
    dont: [
      "Don't use when the values must come from a fixed list; use MultiSelect.",
      "Don't use for a single value; use Input.",
    ],
  },
  related: ["MultiSelect", "Input"],
});
