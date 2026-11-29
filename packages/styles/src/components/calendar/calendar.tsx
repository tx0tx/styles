"use client";

import { forwardRef, type ReactElement, type RefAttributes } from "react";
import {
  DayPicker,
  type DayPickerLocale,
  type DayPickerProps,
  type Labels,
  type Matcher,
} from "react-day-picker";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { ChevronLeftIcon, ChevronRightIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

/** A span of days. Either end is `null` until the user picks it. */
export interface CalendarRange {
  from: Date | null;
  to: Date | null;
}

interface CalendarValues {
  single: Date | null;
  multiple: Date[];
  range: CalendarRange;
}

/** How many days a click selects: one, several separate days, or a continuous range. */
export type CalendarMode = keyof CalendarValues;

export interface CalendarProps<Mode extends CalendarMode = "single"> {
  /**
   * Selection style.
   * @default "single"
   */
  mode?: Mode;
  /** Controlled selection. `Date | null` for `single`, `Date[]` for `multiple`, `{ from, to }` for `range`. */
  value?: CalendarValues[Mode];
  /** Initial selection when uncontrolled. */
  defaultValue?: CalendarValues[Mode];
  /** Called with the new selection after every click. */
  onValueChange?: (value: CalendarValues[Mode]) => void;
  /** Month shown first when uncontrolled. Pass a fixed date in tests. Defaults to the month of today. */
  defaultMonth?: Date;
  /** Controlled visible month. Use with `onMonthChange`. */
  month?: Date;
  /** Called with the first day of the month the user navigated to. */
  onMonthChange?: (month: Date) => void;
  /**
   * How many months to show side by side.
   * @default 1
   */
  numberOfMonths?: number;
  /** Earliest selectable day. Earlier days are disabled and navigation stops at its month. */
  minDate?: Date;
  /** Latest selectable day. Later days are disabled and navigation stops at its month. */
  maxDate?: Date;
  /** Days that cannot be selected: a list of dates or a function that returns `true` for a disabled day. */
  disabled?: Date[] | ((date: Date) => boolean);
  /** First day of the week, 0 for Sunday to 6 for Saturday. Defaults to the locale's first day. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** A `react-day-picker` locale such as `es` from `react-day-picker/locale`. Controls month and weekday names. */
  locale?: Partial<DayPickerLocale>;
  /** Overrides for the navigation and day labels read by screen readers, in `react-day-picker`'s `labels` shape. */
  labels?: Partial<Labels>;
  /** Text direction of the calendar. */
  dir?: "ltr" | "rtl";
  /**
   * Shows days from neighbouring months in the first and last week.
   * @default false
   */
  showOutsideDays?: boolean;
  /**
   * Shows the week number in front of each week.
   * @default false
   */
  showWeekNumbers?: boolean;
  /**
   * Cell size.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** Accessible name of the calendar when there is no visible heading. */
  "aria-label"?: string;
  /** Class for the root element. */
  className?: string;
}

const NO_DAYS: Date[] = [];
const EMPTY_RANGE: CalendarRange = { from: null, to: null };
const EMPTY_VALUES: CalendarValues = { single: null, multiple: NO_DAYS, range: EMPTY_RANGE };

const CLASS_NAMES = {
  months: "jp-calendar__months",
  month: "jp-calendar__month",
  month_caption: "jp-calendar__caption",
  caption_label: "jp-calendar__caption-label",
  nav: "jp-calendar__nav",
  button_previous: "jp-calendar__nav-button",
  button_next: "jp-calendar__nav-button",
  month_grid: "jp-calendar__grid",
  weekdays: "jp-calendar__weekdays",
  weekday: "jp-calendar__weekday",
  week: "jp-calendar__week",
  week_number: "jp-calendar__week-number",
  week_number_header: "jp-calendar__week-number-header",
  day: "jp-calendar__day",
  day_button: "jp-calendar__day-button",
  range_start: "jp-calendar__day--range-start",
  range_middle: "jp-calendar__day--range-middle",
  range_end: "jp-calendar__day--range-end",
};

function NavChevron({ orientation }: { orientation?: "up" | "down" | "left" | "right" }) {
  return orientation === "right" ? <ChevronRightIcon /> : <ChevronLeftIcon />;
}

function disabledMatchers(
  minDate: Date | undefined,
  maxDate: Date | undefined,
  disabled: Date[] | ((date: Date) => boolean) | undefined,
): Matcher[] {
  const matchers: Matcher[] = [];
  if (minDate) matchers.push({ before: minDate });
  if (maxDate) matchers.push({ after: maxDate });
  if (disabled) matchers.push(disabled);
  return matchers;
}

type CalendarComponent = <Mode extends CalendarMode = "single">(
  props: CalendarProps<Mode> & RefAttributes<HTMLDivElement>,
) => ReactElement | null;

/** A month grid for picking one day, several days or a range. Use it inline, or inside a DatePicker. */
export const Calendar = forwardRef<HTMLDivElement, CalendarProps<CalendarMode>>(
  function Calendar(props, ref) {
    const {
      mode = "single",
      value,
      defaultValue,
      onValueChange,
      defaultMonth,
      month,
      onMonthChange,
      numberOfMonths = 1,
      minDate,
      maxDate,
      disabled,
      weekStartsOn,
      locale,
      labels,
      dir,
      showOutsideDays = false,
      showWeekNumbers = false,
      size = "md",
      className,
      "aria-label": ariaLabel,
    } = useDefaults("Calendar", props);

    const [selection, setSelection] = useControllableState<CalendarValues[CalendarMode]>({
      value: value,
      defaultValue: defaultValue ?? EMPTY_VALUES[mode],
      onChange: onValueChange,
    });

    const selectionProps =
      mode === "multiple"
        ? {
            mode,
            selected: selection as Date[],
            onSelect: (days: Date[] | undefined) => setSelection(days ?? NO_DAYS),
          }
        : mode === "range"
          ? {
              mode,
              resetOnSelect: true,
              selected: toDayPickerRange(selection as CalendarRange),
              onSelect: (range: { from?: Date | undefined; to?: Date | undefined } | undefined) =>
                setSelection({ from: range?.from ?? null, to: range?.to ?? null }),
            }
          : {
              mode,
              selected: (selection as Date | null) ?? undefined,
              onSelect: (day: Date | undefined) => setSelection(day ?? null),
            };

    const dayPickerProps: DayPickerProps = {
      ...selectionProps,
      ...(defaultMonth ? { defaultMonth } : {}),
      ...(month ? { month } : {}),
      ...(onMonthChange ? { onMonthChange } : {}),
      ...(minDate ? { startMonth: minDate } : {}),
      ...(maxDate ? { endMonth: maxDate } : {}),
      ...(weekStartsOn !== undefined ? { weekStartsOn } : {}),
      ...(locale ? { locale } : {}),
      ...(labels ? { labels } : {}),
      ...(dir ? { dir } : {}),
      ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
    } as DayPickerProps;

    return (
      <div ref={ref} className={cx("jp-calendar", className)} data-size={size}>
        <DayPicker
          {...dayPickerProps}
          numberOfMonths={numberOfMonths}
          disabled={disabledMatchers(minDate, maxDate, disabled)}
          showOutsideDays={showOutsideDays}
          showWeekNumber={showWeekNumbers}
          classNames={CLASS_NAMES}
          components={{ Chevron: NavChevron }}
        />
      </div>
    );
  },
) as CalendarComponent;

function toDayPickerRange(range: CalendarRange) {
  return range.from ? { from: range.from, to: range.to ?? undefined } : undefined;
}
