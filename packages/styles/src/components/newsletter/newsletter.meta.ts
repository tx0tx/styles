import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Newsletter",
  category: "marketing",
  description:
    "An email signup with a headline, one field, a button, success and error messages and a privacy note. It posts to an `action` URL or calls `onSubscribe`.",
  parts: ["Newsletter"],
  a11y: [
    'The email input has a real label from `label` (visually hidden unless `showLabel` is set), `type="email"`, `autocomplete="email"` and the browser\'s own validation.',
    "On failure the input is marked invalid and the `error` message is linked to it with `aria-describedby` and announced as an alert.",
    "On success the `success` message appears in a polite live region that is present before the message, so screen readers announce it; the check mark before it is decorative.",
    "Without `onSubscribe` the form is a plain `form` that posts to `action`, so signup works without any form script; Field, Input and Button are client components either way.",
    "While `onSubscribe` is pending the button is busy and ignores further clicks, so a double submit cannot happen.",
    "Translate `label`, `placeholder`, `submitLabel`, `success` and `error` for other locales.",
  ],
  cssVars: {
    "--jp-newsletter-padding": "Vertical padding of the section.",
  },
  usage: {
    do: [
      "Say what people will receive and how often in `description`, and link your privacy policy in `privacy`.",
      "Use `action` with a server endpoint so signup works without JavaScript; use `onSubscribe` for client-side calls.",
    ],
    dont: [
      "Don't use `onSubscribe` from a Server Component; a function cannot cross to the client. Wrap it in a small client component.",
      "Don't pre-check consent or hide the privacy note.",
    ],
  },
  related: ["Hero", "CTA", "Field", "Input"],
});
