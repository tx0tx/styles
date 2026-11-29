"use client";

import { forwardRef, type ReactNode, useMemo, useState } from "react";
import type { DayPickerLocale } from "react-day-picker";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { DateField } from "../../internal/date-field.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Calendar, type CalendarRange } from "../calendar/calendar.tsx";

export interface DateRangePresetControls {
  /** Applies the range, as if the user had picked it in the calendar, and closes the popup. */
  setRange: (range: CalendarRange) => void;
}

export interface DateRangePickerProps {
  /** Controlled range. `from` and `to` are `null` until picked. */
  value?: CalendarRange;
  /** Initial range when uncontrolled. */
  defaultValue?: CalendarRange;
  /** Called with the range after every click in the calendar, and when a preset or the clear button applies one. */
  onValueChange?: (value: CalendarRange) => void;
  /**
   * Shortcuts shown beside the calendar, such as "Last 7 days" buttons. Pass a function to receive
   * `setRange`. Compute the ranges from a date you control, not from `new Date()` in render, if the output must be stable.
   */
  presets?: ReactNode | ((controls: DateRangePresetControls) => ReactNode);
  /** Text shown while no range is selected. */
  placeholder?: string;
  /**
   * BCP 47 language tag used to format the dates in the trigger, e.g. `"de-DE"`. Defaults to the runtime locale.
   * To localize the calendar itself, pass `calendarLocale` too.
   */
  locale?: string;
  /**
   * Options for `Intl.DateTimeFormat` that format the dates in the trigger.
   * @default { dateStyle: "medium" }
   */
  formatOptions?: Intl.DateTimeFormatOptions;
  /**
   * Shows a button that clears the range while one is selected.
   * @default false
   */
  clearable?: boolean;
  /**
   * Accessible name of the clear button.
   * @default "Clear dates"
   */
  clearLabel?: string;
  /**
   * Accessible name of the calendar popup.
   * @default "Choose date range"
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
  /** Month the calendar opens on when no range is selected. Defaults to the month of today. */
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
const EMPTY_RANGE: CalendarRange = { from: null, to: null };
const VISIBLE_MONTHS = 2;
const OPEN_ENDED = "–";

/** An input-like button that opens a two-month calendar to pick a start and end date, with room for presets. */
export const DateRangePicker = forwardRef<HTMLButtonElement, DateRangePickerProps>(
  function DateRangePicker(props, ref) {
    const {
      value,
      defaultValue = EMPTY_RANGE,
      onValueChange,
      presets,
      placeholder = "Select a date range",
      locale,
      formatOptions = DEFAULT_FORMAT,
      clearable = false,
      clearLabel = "Clear dates",
      popupLabel = "Choose date range",
      minDate,
      maxDate,
      disabledDates,
      weekStartsOn,
      calendarLocale,
      defaultMonth,
      size = "md",
      invalid = false,
      disabled = false,
      id,
      className,
      container,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    } = useDefaults("DateRangePicker", props);

    const [range, setRange] = useControllableState<CalendarRange>({
      value: value,
      defaultValue: defaultValue,
      onChange: onValueChange,
    });
    const [open, setOpen] = useState(false);
    const formatter = useMemo(
      () => new Intl.DateTimeFormat(locale, formatOptions),
      [locale, formatOptions],
    );

    const { from, to } = range;
    const text = !from
      ? null
      : to
        ? formatter.formatRange(from, to)
        : `${formatter.format(from)} ${OPEN_ENDED}`;
    const openMonth = from ?? defaultMonth;

    function applyPreset(next: CalendarRange) {
      setRange(next);
      setOpen(false);
    }

    return (
      <DateField
        ref={ref}
        block="jp-date-range-picker"
        text={text}
        placeholder={placeholder}
        open={open}
        onOpenChange={setOpen}
        onClear={clearable ? () => setRange(EMPTY_RANGE) : undefined}
        clearLabel={clearLabel}
        popupLabel={popupLabel}
        size={size}
        invalid={invalid}
        disabled={disabled}
        name={undefined}
        formValue={undefined}
        id={id}
        className={className}
        container={container}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
      >
        <div className="jp-date-range-picker__layout">
          {presets !== undefined && (
            <div className="jp-date-range-picker__presets">
              {typeof presets === "function" ? presets({ setRange: applyPreset }) : presets}
            </div>
          )}
          <Calendar
            mode="range"
            numberOfMonths={VISIBLE_MONTHS}
            value={range}
            onValueChange={(next) => {
              setRange(next);
              if (next.from && next.to) setOpen(false);
            }}
            {...(openMonth ? { defaultMonth: openMonth } : {})}
            {...(minDate ? { minDate } : {})}
            {...(maxDate ? { maxDate } : {})}
            {...(disabledDates ? { disabled: disabledDates } : {})}
            {...(weekStartsOn !== undefined ? { weekStartsOn } : {})}
            {...(calendarLocale ? { locale: calendarLocale } : {})}
          />
        </div>
      </DateField>
    );
  },
);
