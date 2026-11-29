"use client";

import { type ChangeEvent, forwardRef, type KeyboardEvent, useRef } from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { ClockIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface TimePickerLabels {
  /** Accessible name of the hour field. */
  hour: string;
  /** Accessible name of the minute field. */
  minute: string;
  /** Accessible name of the second field. */
  second: string;
  /** Accessible name of the AM/PM field in 12-hour mode. */
  period: string;
  /** Text for the morning period. */
  am: string;
  /** Text for the afternoon period. */
  pm: string;
}

export interface TimePickerProps {
  /** Controlled time as `"HH:mm"`, or `"HH:mm:ss"` with `showSeconds`. `null` means no time is set. */
  value?: string | null;
  /** Initial time when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the new time in 24-hour `"HH:mm"` (or `"HH:mm:ss"`) form, whatever the display cycle. */
  onValueChange?: (value: string) => void;
  /**
   * Display cycle. The value is always 24-hour.
   * @default 24
   */
  hourCycle?: 12 | 24;
  /**
   * Adds a seconds field.
   * @default false
   */
  showSeconds?: boolean;
  /**
   * Minutes moved by ArrowUp and ArrowDown on the minute field. Typing can still enter any minute.
   * @default 1
   */
  step?: number;
  /** Earliest allowed time as `"HH:mm"`. Earlier times are clamped to it. */
  min?: string;
  /** Latest allowed time as `"HH:mm"`. Later times are clamped to it. */
  max?: string;
  /**
   * Strings the picker supplies itself. Override any of them to translate.
   * @default English
   */
  labels?: Partial<TimePickerLabels>;
  /**
   * Control height.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: sets `aria-invalid` and the danger border.
   * @default false
   */
  invalid?: boolean;
  /**
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /** Field name submitted with a form, as `HH:mm` or `HH:mm:ss`. */
  name?: string;
  /** Accessible name of the group when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the group. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the root element. */
  className?: string;
}

interface Clock {
  hour: number;
  minute: number;
  second: number;
}

type Segment = "hour" | "minute" | "second" | "period";

const TIME_PATTERN = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;
const HOURS_PER_DAY = 24;
const HOURS_PER_HALF_DAY = 12;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const LAST_MINUTE = 59;
const LAST_SECOND_OF_DAY = HOURS_PER_DAY * SECONDS_PER_HOUR - 1;
const PAD = 2;
const EMPTY = "--";
const PENDING_DIGITS = 2;
const DEFAULT_STEP = 1;

const DEFAULT_LABELS: TimePickerLabels = {
  hour: "Hours",
  minute: "Minutes",
  second: "Seconds",
  period: "AM or PM",
  am: "AM",
  pm: "PM",
};

function pad(value: number): string {
  return String(value).padStart(PAD, "0");
}

function parseTime(text: string | null | undefined): Clock | null {
  const match = text ? TIME_PATTERN.exec(text) : null;
  if (!match) return null;
  const clock = { hour: Number(match[1]), minute: Number(match[2]), second: Number(match[3] ?? 0) };
  const valid =
    clock.hour < HOURS_PER_DAY && clock.minute <= LAST_MINUTE && clock.second <= LAST_MINUTE;
  return valid ? clock : null;
}

function formatTime({ hour, minute, second }: Clock, showSeconds: boolean): string {
  const hoursAndMinutes = `${pad(hour)}:${pad(minute)}`;
  return showSeconds ? `${hoursAndMinutes}:${pad(second)}` : hoursAndMinutes;
}

function toSeconds({ hour, minute, second }: Clock): number {
  return hour * SECONDS_PER_HOUR + minute * SECONDS_PER_MINUTE + second;
}

function fromSeconds(total: number): Clock {
  return {
    hour: Math.floor(total / SECONDS_PER_HOUR),
    minute: Math.floor((total % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE),
    second: total % SECONDS_PER_MINUTE,
  };
}

function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/** Moves a minute to the previous or next multiple of `step`, wrapping within the hour. */
function stepMinute(minute: number, step: number, direction: 1 | -1): number {
  const slots = Math.floor(LAST_MINUTE / step) + 1;
  const index = direction === 1 ? Math.floor(minute / step) + 1 : Math.ceil(minute / step) - 1;
  return wrap(index, slots) * step;
}

function stepHour(clock: Clock, cycle: 12 | 24, direction: 1 | -1): number {
  if (cycle === 24) return wrap(clock.hour + direction, HOURS_PER_DAY);
  const half = clock.hour >= HOURS_PER_HALF_DAY ? HOURS_PER_HALF_DAY : 0;
  return half + wrap(clock.hour + direction, HOURS_PER_HALF_DAY);
}

function displayHour(hour: number, cycle: 12 | 24): number {
  if (cycle === 24) return hour;
  return hour % HOURS_PER_HALF_DAY === 0 ? HOURS_PER_HALF_DAY : hour % HOURS_PER_HALF_DAY;
}

/** Sets a typed value on one field, keeping the others. */
function withSegment(clock: Clock, segment: Segment, typed: number, cycle: 12 | 24): Clock {
  if (segment === "minute") return { ...clock, minute: typed };
  if (segment === "second") return { ...clock, second: typed };
  if (cycle === 24) return { ...clock, hour: typed };
  const half = clock.hour >= HOURS_PER_HALF_DAY ? HOURS_PER_HALF_DAY : 0;
  return { ...clock, hour: half + (typed % HOURS_PER_HALF_DAY) };
}

/** An hour, minute and optional second field group that edits a time with the keyboard. */
export const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>(
  function TimePicker(props, ref) {
    const {
      value,
      defaultValue = null,
      onValueChange,
      hourCycle = 24,
      showSeconds = false,
      step = DEFAULT_STEP,
      min,
      max,
      labels: labelOverrides,
      size = "md",
      invalid = false,
      disabled = false,
      name,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    } = useDefaults("TimePicker", props);
    const labels = { ...DEFAULT_LABELS, ...labelOverrides };

    const [text, setText] = useControllableState<string | null>({
      value: value,
      defaultValue: defaultValue,
      onChange: (next) => {
        if (next !== null) onValueChange?.(next);
      },
    });
    const pending = useRef<{ segment: Segment; digits: string } | null>(null);
    const groupRef = useRef<HTMLDivElement | null>(null);

    const clock = parseTime(text);
    const minClock = parseTime(min);
    const maxClock = parseTime(max);
    const minSeconds = minClock ? toSeconds(minClock) : 0;
    const maxSeconds = maxClock ? toSeconds(maxClock) : LAST_SECOND_OF_DAY;

    const lastHour = hourCycle === 12 ? HOURS_PER_HALF_DAY : HOURS_PER_DAY - 1;

    function commit(next: Clock) {
      const clamped = Math.min(maxSeconds, Math.max(minSeconds, toSeconds(next)));
      setText(formatTime(fromSeconds(clamped), showSeconds));
    }

    function focusNext(from: HTMLElement) {
      const fields = Array.from(
        groupRef.current?.querySelectorAll<HTMLInputElement>("input[role=spinbutton]") ?? [],
      );
      fields[fields.indexOf(from as HTMLInputElement) + 1]?.focus();
    }

    function handleKeyDown(segment: Segment, event: KeyboardEvent<HTMLInputElement>) {
      const direction = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
      if (direction === 0) {
        if (event.key === "Backspace" || event.key === "Delete") event.preventDefault();
        return;
      }
      event.preventDefault();
      pending.current = null;
      const base = clock ?? fromSeconds(minSeconds);
      if (!clock) return commit(base);
      if (segment === "hour") commit({ ...base, hour: stepHour(base, hourCycle, direction) });
      else if (segment === "minute")
        commit({ ...base, minute: stepMinute(base.minute, step, direction) });
      else if (segment === "second")
        commit({ ...base, second: wrap(base.second + direction, SECONDS_PER_MINUTE) });
      else commit({ ...base, hour: wrap(base.hour + HOURS_PER_HALF_DAY, HOURS_PER_DAY) });
    }

    function handleInput(segment: Segment, event: ChangeEvent<HTMLInputElement>) {
      const typed = event.target.value.slice(-1).toLowerCase();
      const base = clock ?? fromSeconds(minSeconds);
      if (segment === "period") {
        const isPm = base.hour >= HOURS_PER_HALF_DAY;
        if ((typed === "a" && isPm) || (typed === "p" && !isPm)) {
          commit({ ...base, hour: wrap(base.hour + HOURS_PER_HALF_DAY, HOURS_PER_DAY) });
        }
        return;
      }
      if (!/^\d$/.test(typed)) return;
      const limit = segment === "hour" ? lastHour : LAST_MINUTE;
      const previous = pending.current?.segment === segment ? pending.current.digits : "";
      const digits = Number(previous + typed) > limit ? typed : previous + typed;
      const number = Number(digits);
      if (segment === "hour" && hourCycle === 12 && number === 0) {
        pending.current = { segment, digits };
        return;
      }
      commit(withSegment(base, segment, number, hourCycle));
      const done = digits.length >= PENDING_DIGITS || number * 10 > limit;
      pending.current = done ? null : { segment, digits };
      if (done) focusNext(event.target);
    }

    const segments: Segment[] = [
      "hour",
      "minute",
      ...(showSeconds ? (["second"] as const) : []),
      ...(hourCycle === 12 ? (["period"] as const) : []),
    ];

    function fieldProps(segment: Segment) {
      if (segment === "period") {
        const shown = clock ? (clock.hour >= HOURS_PER_HALF_DAY ? labels.pm : labels.am) : EMPTY;
        return { shown, now: undefined, low: undefined, high: undefined };
      }
      if (!clock) return { shown: EMPTY, now: undefined, low: 0, high: LAST_MINUTE };
      const now = segment === "hour" ? displayHour(clock.hour, hourCycle) : clock[segment];
      return {
        shown: pad(now),
        now,
        low: segment === "hour" && hourCycle === 12 ? 1 : 0,
        high: segment === "hour" ? lastHour : LAST_MINUTE,
      };
    }

    return (
      // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics and default styling this group does not want
      <div
        ref={(node) => {
          groupRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="group"
        className={cx("jp-time-picker", className)}
        data-size={size}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
      >
        <ClockIcon className="jp-time-picker__icon" />
        {segments.map((segment, index) => {
          const field = fieldProps(segment);
          return (
            <span key={segment} className="jp-time-picker__segment-wrap">
              {index > 0 && segment !== "period" && (
                <span className="jp-time-picker__separator" aria-hidden="true">
                  :
                </span>
              )}
              <input
                type="text"
                role="spinbutton"
                inputMode={segment === "period" ? "text" : "numeric"}
                autoComplete="off"
                className="jp-time-picker__segment"
                data-segment={segment}
                value={field.shown}
                disabled={disabled}
                aria-label={labels[segment]}
                aria-invalid={invalid || undefined}
                aria-valuenow={field.now}
                aria-valuemin={field.low}
                aria-valuemax={field.high}
                aria-valuetext={field.shown}
                onFocus={(event) => {
                  pending.current = null;
                  event.target.select();
                }}
                onKeyDown={(event) => handleKeyDown(segment, event)}
                onChange={(event) => handleInput(segment, event)}
              />
            </span>
          );
        })}
        {name !== undefined && (
          <input type="hidden" name={name} value={clock ? formatTime(clock, showSeconds) : ""} />
        )}
      </div>
    );
  },
);
