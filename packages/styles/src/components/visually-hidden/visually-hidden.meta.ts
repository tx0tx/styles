import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "VisuallyHidden",
  category: "utilities",
  description:
    "Hides text from sight while leaving it readable by screen readers. Use it for labels and status messages that the layout already conveys visually.",
  a11y: [
    "The content stays in the accessibility tree and is announced normally; it is not display:none or aria-hidden.",
    "Focusable children remain focusable but invisible, which fails WCAG 2.4.7. Use it only for non-interactive text.",
    "Renders a span, so it is valid inside buttons and links.",
  ],
  usage: {
    do: [
      "Give an icon-only link or control a text name when an aria-label is not an option.",
      "Add a table caption or form heading that sighted users get from context.",
    ],
    dont: [
      "Don't hide long passages; screen reader users should not get a different page.",
      "Don't put focusable controls inside.",
    ],
  },
  related: ["IconButton", "CopyButton"],
});
