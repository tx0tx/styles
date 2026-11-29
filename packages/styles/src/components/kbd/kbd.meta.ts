import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Kbd",
  category: "typography",
  description:
    "A single keyboard key. Place several side by side to document a shortcut or key sequence.",
  parts: ["Kbd"],
  a11y: [
    "Renders a native <kbd> element so assistive technology can identify it as keyboard input.",
    'Symbol keys such as the command sign are read inconsistently; add an `aria-label` (for example "Command") or spell the key out.',
    'Separate keys in a combination with a visible "+" in text so the sequence is also clear without the key styling.',
  ],
  cssVars: {
    "--jp-kbd-radius": "Corner radius. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: ['Use one Kbd per key and put a "+" between keys pressed together.'],
    dont: ["Don't use it for buttons or for text that is not typed on a keyboard."],
  },
  related: ["Code", "Text"],
  playground: { children: "Esc" },
});
