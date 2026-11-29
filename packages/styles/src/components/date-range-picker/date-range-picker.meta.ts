import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "DateRangePicker",
  category: "forms",
  description:
    'An input-like button that opens a two-month Calendar to pick a start and end date, with a slot for preset ranges such as "Last 7 days". The value is `{ from, to }` with `Date | null` ends.',
  parts: ["DateRangePicker"],
  a11y: [
    "Needs a label: point a <label htmlFor> at the picker's `id`, or pass `aria-label`. The trigger's name always includes the selected range.",
    "The popup is a dialog named by `popupLabel`; Escape closes it and returns focus to the trigger. It closes once both ends are chosen.",
    "Inside the calendar, Arrow keys move by day and week, PageUp and PageDown change month, Enter or Space picks the start, then the end.",
    "Preset buttons you supply are ordinary buttons in the popup's tab order; give each a clear text label.",
    "The clear button is named by `clearLabel`; translate it with the rest of the UI.",
  ],
  cssVars: {
    "--jp-date-range-picker-radius":
      "Corner radius of the trigger and popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Offer presets for the ranges people pick most, such as the last 7 or 30 days.",
      "Use `minDate` and `maxDate` to keep ranges inside the data you have.",
    ],
    dont: [
      "Don't use for a single date; use DatePicker.",
      "Don't use for two unrelated dates; use two DatePickers.",
    ],
  },
  related: ["DatePicker", "Calendar"],
});
