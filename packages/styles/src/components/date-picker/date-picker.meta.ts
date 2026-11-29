import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "DatePicker",
  category: "forms",
  description:
    "An input-like button that opens a Calendar in a popover and shows the chosen date formatted for the user's locale. The value is a `Date` or `null`.",
  parts: ["DatePicker"],
  a11y: [
    "Needs a label: point a <label htmlFor> at the picker's `id`, or pass `aria-label`. The trigger's name always includes the selected date.",
    "The popup is a dialog named by `popupLabel`; focus moves into the calendar, Escape closes it and returns focus to the trigger.",
    "Inside the calendar, Arrow keys move by day and week, PageUp and PageDown change month, Enter or Space picks a date and closes the popup.",
    "The optional clear button is a real button named by `clearLabel`, placed after the trigger in tab order.",
    "`invalid` shows the danger border only; link the error text with aria-describedby. Pass `name` to submit the date as YYYY-MM-DD.",
  ],
  cssVars: {
    "--jp-date-picker-radius":
      "Corner radius of the trigger and popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Pass `locale` so the trigger text matches the page language, and `calendarLocale` for the popup.",
      "Use `minDate` and `maxDate` for booking windows and deadlines.",
    ],
    dont: [
      "Don't use for dates far in the past such as birthdays; use three Selects or a text Input.",
      "Don't use for a start and end date together; use DateRangePicker.",
    ],
  },
  related: ["Calendar", "DateRangePicker", "TimePicker"],
});
