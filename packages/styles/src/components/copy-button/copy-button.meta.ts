import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "CopyButton",
  category: "actions",
  description:
    "Copies a string to the clipboard and shows a short-lived copied state, or a failed state when the browser refuses. Built on useClipboard.",
  a11y: [
    'A visually hidden role="status" region announces the copied or failed label, because a changed label on a focused button is not reliably spoken.',
    "In `iconOnly` mode the current label is the accessible name, so it still reads correctly when focus returns to the button.",
    "Failure is visible, not just announced: the tone switches to danger and the icon becomes an alert.",
    "The Clipboard API needs a secure context (HTTPS or localhost) and, in some browsers, a user gesture; otherwise `onCopyError` fires.",
  ],
  cssVars: {
    "--jp-button-radius": "Corner radius, inherited from Button.",
  },
  usage: {
    do: [
      "Place it next to the value it copies, such as a token, command or URL.",
      "Pass translated `label`, `copiedLabel` and `failedLabel` in localised apps.",
      "Handle `onCopyError` by showing the value in a selectable field as a fallback.",
    ],
    dont: [
      "Don't copy secrets without telling the user what was placed on their clipboard.",
      "Don't rely on the copied state alone to confirm; the live region and label carry it for assistive technology.",
    ],
  },
  related: ["Button", "IconButton", "VisuallyHidden"],
  playground: { props: { value: "pnpm add @jplimack/styles" } },
});
