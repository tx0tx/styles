import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "PinInput",
  category: "forms",
  description:
    "A row of single-character boxes for one-time codes and verification PINs. Typing advances, Backspace steps back, and pasting or autofill fills every box.",
  parts: ["PinInput"],
  a11y: [
    "Needs a label: point a <label htmlFor> at the PinInput's `id`, or pass `aria-label`. The label names the first box.",
    'Every later box is named "Character N of M"; translate that with `slotLabel`.',
    'Arrow keys, Backspace and Delete move between boxes. The first box carries autocomplete="one-time-code" so the platform can offer the SMS code.',
    "Masked boxes use a password input, so screen readers do not read the characters aloud.",
    "`invalid` sets aria-invalid on every box; link the error text with aria-describedby.",
  ],
  cssVars: {
    "--jp-pin-input-radius": "Corner radius of each box. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Match `length` and `type` to the code you send.",
      "Call your verify endpoint from `onComplete` instead of adding a submit button.",
    ],
    dont: [
      "Don't use for passwords or free text; use Input.",
      "Don't use more than eight boxes; people stop being able to scan them.",
    ],
  },
  related: ["Input"],
  playground: { props: { length: 6, "aria-label": "Verification code" } },
});
