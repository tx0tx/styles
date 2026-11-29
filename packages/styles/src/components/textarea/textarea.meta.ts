import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Textarea",
  category: "forms",
  description:
    "A multi-line text field for comments, descriptions and other free text. It is a native <textarea>, sized and styled like Input, with an optional auto-grow mode.",
  a11y: [
    "Needs a label: a <label htmlFor>, a Field with FieldLabel, or `aria-label`.",
    "`invalid` sets aria-invalid; link the error text with aria-describedby (a Field does both).",
    "Inside a Field it takes the id, describedby, invalid, disabled and required state automatically.",
    "`autoGrow` relies on CSS `field-sizing: content` (Chrome, Edge and Safari 26+; not yet Firefox). Where it is missing the box keeps its `rows` height and scrolls, which stays fully usable.",
  ],
  cssVars: {
    "--jp-textarea-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Set `rows` to the number of lines you expect.",
      "Use `autoGrow` for notes that vary a lot in length, and cap it with `max-height`.",
    ],
    dont: ["Don't use it for short single-line values; use Input."],
  },
  related: ["Input", "Field"],
  playground: { props: { placeholder: "Write something", "aria-label": "Message" } },
});
