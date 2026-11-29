import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Toggle",
  category: "actions",
  description:
    "A button with an on and an off state, such as bold, mute or favourite. Built on Base UI Toggle. For a setting that applies on submit, use Switch or Checkbox instead.",
  a11y: [
    'Renders a native button with aria-pressed, so assistive technology announces "pressed" or "not pressed".',
    "Space and Enter toggle it.",
    'The accessible name must not change with state; name the thing being toggled ("Bold"), not the result.',
    "An icon-only toggle needs an `aria-label`.",
    "In forced-colors mode the pressed state uses the system Highlight colours.",
  ],
  cssVars: {
    "--jp-toggle-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use for options that take effect immediately and can be flipped back.",
      "Group related toggles in a ToggleGroup.",
    ],
    dont: [
      "Don't swap the label between Mute and Unmute; the pressed state already says it.",
      "Don't use for navigation or for a one-shot action; use Button.",
    ],
  },
  related: ["ToggleGroup", "Button", "IconButton"],
  playground: { props: { "aria-label": "Bold" }, children: "Bold" },
});
