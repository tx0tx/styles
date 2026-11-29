import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Form",
  category: "forms",
  description:
    "A <form> that spaces its fields and hands an `errors` map to the Fields named in it. FormErrorSummary lists every error with a link that moves focus to the invalid field.",
  parts: ["Form", "FormErrorSummary"],
  a11y: [
    "FormErrorSummary is a role=alert region: it is announced when it appears, then lists each error as a link that focuses the field.",
    "It is focusable (tabindex -1) so you can move focus to it after a failed submit with a ref.",
    "Each Field with a `name` shows its error text and sets aria-invalid on its control; the text is linked with aria-describedby.",
    "Add `noValidate` when you validate yourself, otherwise the browser's own bubbles replace your messages.",
  ],
  cssVars: {
    "--jp-form-radius": "Corner radius of the error summary. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Give every Field a `name` that matches the key in `errors`.",
      "Pass `labels` to FormErrorSummary so the list names fields the way the form does.",
      "After a failed submit, focus the summary so keyboard and screen-reader users land on it.",
    ],
    dont: ["Don't clear `errors` on every keystroke; clear a field's error when it becomes valid."],
  },
  related: ["Field", "Fieldset", "Button"],
});
