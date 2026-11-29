import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Input",
  category: "forms",
  description:
    "A single-line text field for names, emails, search terms and other short values. It is a native <input>, so every input attribute works.",
  a11y: [
    "Needs a label: a <label htmlFor> pointing at the input's id, or `aria-label` when no visible label fits.",
    "`invalid` sets aria-invalid. Link the error text with aria-describedby so it is announced.",
    "Placeholder text is not a label and meets contrast only as a hint; never put required information there.",
    "Use the right `type` and `autoComplete` so mobile keyboards and password managers behave.",
  ],
  cssVars: {
    "--jp-input-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: ['Set `type="email"`, `inputMode` and `autoComplete` to match the data.'],
    dont: ["Don't use it for long text; use a textarea."],
  },
  related: ["Select", "Button"],
  playground: { props: { placeholder: "you@example.com", "aria-label": "Email" } },
});
