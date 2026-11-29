import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Calendar",
  category: "data-display",
  description:
    "A month grid for picking one day, several days or a range. Built on react-day-picker and styled with the library's tokens; use it inline, or through DatePicker and DateRangePicker.",
  parts: ["Calendar"],
  a11y: [
    "The grid follows the date-picker pattern: Tab enters it once, Arrow keys move by day and week, PageUp and PageDown change month, Shift with PageUp or PageDown changes year, Home and End jump to the start and end of the week, Enter or Space selects.",
    "Every day button carries its full date as its accessible name and selected days report aria-selected; navigation buttons are named by `labels`.",
    "Disabled days (`minDate`, `maxDate`, `disabled`) are skipped by selection and shown with a strikethrough as well as lower contrast.",
    "Selected days, range ends and today do not rely on colour alone: today has an outline and the selection fills the whole cell. Forced-colours mode uses system colours.",
    "Month and weekday names, and the first day of the week, follow the `locale` you pass; override screen-reader strings with `labels`.",
  ],
  cssVars: {
    "--jp-calendar-radius": "Corner radius of day cells and buttons. Defaults to --jp-radius-md.",
    "--jp-calendar-cell-size":
      "Width and height of a day cell. Defaults to the control height of `size`.",
  },
  usage: {
    do: [
      "Pass `minDate` and `maxDate` instead of validating after the fact.",
      "Pass `defaultMonth` when the selection is empty and a specific month should open.",
    ],
    dont: [
      "Don't use for choosing a date inside a form field; use DatePicker.",
      "Don't use for birth dates far in the past; type the date in an Input.",
    ],
  },
  related: ["DatePicker", "DateRangePicker"],
  status: "beta",
});
