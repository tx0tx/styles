import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Tag",
  category: "data-display",
  description:
    "An interactive chip for filters, labels and selected values. It can toggle on and off and can be removed. Use Badge for a static status label.",
  parts: ["Tag"],
  a11y: [
    "A selectable tag renders its label as a <button aria-pressed>, so Space and Enter toggle it and the state is announced. A check icon is added when selected, so colour is not the only signal.",
    'The remove button is named from `removeLabel` plus the tag text through aria-labelledby (for example "Remove Design"). Translate `removeLabel` for other languages.',
    "`disabled` disables both buttons natively, so neither handler can fire.",
    "Every button has a visible focus ring; selected state uses system colours in forced-colors mode.",
  ],
  cssVars: {
    "--jp-tag-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use `selectable` for filter chips and `onRemove` for values the user added.",
      "Keep labels short; long text is truncated with an ellipsis.",
    ],
    dont: [
      "Don't use a Tag for read-only status; use Badge.",
      "Don't add `onRemove` without updating the list that rendered the tag.",
    ],
  },
  related: ["Badge", "TagInput"],
  playground: { props: { selectable: true }, children: "Design" },
});
