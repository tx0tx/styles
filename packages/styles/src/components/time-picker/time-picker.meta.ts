import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "TimePicker",
  category: "forms",
  description:
    'Edits a time of day as separate hour, minute and optional second fields, in a 12 or 24-hour display. The value is always a 24-hour "HH:mm" string.',
  parts: ["TimePicker"],
  a11y: [
    "The fields form a group: name it with `aria-label` or `aria-labelledby`. Each field is a spinbutton named by `labels` (Hours, Minutes, Seconds, AM or PM).",
    "ArrowUp and ArrowDown change the focused field: hours by 1, minutes by `step`, seconds by 1, and they wrap within their range. On an empty picker the first press sets the earliest allowed time.",
    "Typing digits fills the focused field and moves to the next once it is complete; in the AM or PM field, typing A or P sets the period. Tab moves between fields.",
    "`min` and `max` clamp the value, so out-of-range times can never be committed.",
    "`invalid` sets aria-invalid on every field; link the error text with aria-describedby.",
  ],
  cssVars: {
    "--jp-time-picker-radius": "Corner radius of the group. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use `step` for slots such as 15 minutes.",
      "Keep the stored value in 24-hour form and switch only the display with `hourCycle`.",
    ],
    dont: [
      'Don\'t use for durations such as "90 minutes"; use Input or NumberField.',
      "Don't use for a date and time in one field; combine it with DatePicker.",
    ],
  },
  related: ["DatePicker", "Input"],
});
