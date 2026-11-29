"use client";

import { forwardRef, useMemo, useState } from "react";
import type { DayPickerLocale } from "react-day-picker";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { DateField } from "../../internal/date-field.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Calendar } from "../calendar/calendar.tsx";

export interface DatePickerProps {
  /** Controlled date. `null` means no date is selected. */
  value?: Date | null;
  /** Initial date when uncontrolled. */
  defaultValue?: Date | null;
  /** Called with the picked date, or `null` when it is cleared. */
  onValueChange?: (value: Date | null) => void;
  /** Text shown while no date is selected. */
  placeholder?: string;
  /**
   * BCP 47 language tag used to format the date in the trigger, e.g. `"de-DE"`. Defaults to the runtime locale.
   * To localize the calendar itself, pass `calendarLocale` too.
   */
  locale?: string;
  /**
   * Options for `Intl.DateTimeFormat` that format the date in the trigger.
   * @default { dateStyle: "medium" }
   */
  formatOptions?: Intl.DateTimeFormatOptions;
  /**
   * Shows a button that clears the date while one is selected.
   * @default false
   */
  clearable?: boolean;
  /**
   * Accessible name of the clear button.
   * @default "Clear date"
   */
  clearLabel?: string;
  /**
   * Accessible name of the calendar popup.
   * @default "Choose date"
   */
  popupLabel?: string;
  /** Earliest selectable day. */
  minDate?: Date;
  /** Latest selectable day. */
  maxDate?: Date;
  /** Days that cannot be selected: a list of dates or a function that returns `true` for a disabled day. */
  disabledDates?: Date[] | ((date: Date) => boolean);
  /** First day of the week, 0 for Sunday to 6 for Saturday. Defaults to the calendar locale's first day. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** A `react-day-picker` locale for month and weekday names in the popup. */
  calendarLocale?: Partial<DayPickerLocale>;
  /** Month the calendar opens on when no date is selected. Defaults to the month of today. */
  defaultMonth?: Date;
  /**
   * Control height.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: shows the danger border. Link the error text with `aria-describedby`.
   * @default false
   */
  invalid?: boolean;
  /**
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /** Field name submitted with a form, as `YYYY-MM-DD`. */
  name?: string;
  /** Id of the trigger, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the picker. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the root element. */
  className?: string;
  /**
   * Element the popup is rendered into. Pass one inside a themed subtree so the popup inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = { dateStyle: "medium" };
const ISO_MONTH_PAD = 2;

function toIsoDate(date: Date): string {
  const part = (value: number) => String(value).padStart(ISO_MONTH_PAD, "0");
  return `${date.getFullYear()}-${part(date.getMonth() + 1)}-${part(date.getDate())}`;
}

/** An input-like button that opens a calendar and shows the chosen date in the user's format. */
export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(props, ref) {
    const {
      value,
      defaultValue = null,
      onValueChange,
      placeholder = "Select a date",
      locale,
      formatOptions = DEFAULT_FORMAT,
      clearable = false,
      clearLabel = "Clear date",
      popupLabel = "Choose date",
      minDate,
      maxDate,
      disabledDates,
      weekStartsOn,
      calendarLocale,
      defaultMonth,
      size = "md",
      invalid = false,
      disabled = false,
      name,
      id,
      className,
      container,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    } = useDefaults("DatePicker", props);

    const [date, setDate] = useControllableState<Date | null>({
      value: value,
      defaultValue: defaultValue,
      onChange: onValueChange,
    });
    const [open, setOpen] = useState(false);
    const openMonth = date ?? defaultMonth;
    const formatter = useMemo(
      () => new Intl.DateTimeFormat(locale, formatOptions),
      [locale, formatOptions],
    );

    return (
      <DateField
        ref={ref}
        block="jp-date-picker"
        text={date ? formatter.format(date) : null}
        placeholder={placeholder}
        open={open}
        onOpenChange={setOpen}
        onClear={clearable ? () => setDate(null) : undefined}
        clearLabel={clearLabel}
        popupLabel={popupLabel}
        size={size}
        invalid={invalid}
        disabled={disabled}
        name={name}
        formValue={date ? toIsoDate(date) : ""}
        id={id}
        className={className}
        container={container}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
      >
        <Calendar
          value={date}
          onValueChange={(next) => {
            setDate(next);
            setOpen(false);
          }}
          {...(openMonth ? { defaultMonth: openMonth } : {})}
          {...(minDate ? { minDate } : {})}
          {...(maxDate ? { maxDate } : {})}
          {...(disabledDates ? { disabled: disabledDates } : {})}
          {...(weekStartsOn !== undefined ? { weekStartsOn } : {})}
          {...(calendarLocale ? { locale: calendarLocale } : {})}
        />
      </DateField>
    );
  },
);
