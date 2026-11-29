import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Button",
  category: "actions",
  description:
    "Triggers an action such as submitting a form or opening a dialog. For navigation, keep the Button look and pass a link through `render`.",
  a11y: [
    'Renders a native <button type="button">, so Enter and Space activate it and it is focusable by default.',
    "`loading` sets aria-busy and aria-disabled and blocks clicks while keeping the button focusable, so focus is not lost mid-action.",
    "An icon-only button needs an `aria-label`.",
    "The focus ring uses --jp-color-ring and is visible in both colour schemes.",
  ],
  cssVars: {
    "--jp-button-radius": "Corner radius. Defaults to --jp-radius-md.",
    "--jp-button-font": "Font family. Defaults to --jp-font-sans.",
    "--jp-button-weight": "Font weight. Defaults to --jp-weight-medium.",
  },
  usage: {
    do: [
      "Use one solid accent button per view for the primary action.",
      'Use tone="danger" for destructive actions and confirm them with a Dialog.',
      "Use render={<a href=... />} or a router Link when the button navigates.",
    ],
    dont: ["Don't disable a button without explaining why nearby; prefer validation messages."],
  },
  related: ["Badge", "Dialog"],
  playground: { children: "Save changes" },
});
