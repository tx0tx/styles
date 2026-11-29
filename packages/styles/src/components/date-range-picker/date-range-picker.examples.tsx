import { useState } from "react";
import { Button } from "../button/button.tsx";
import type { CalendarRange } from "../calendar/calendar.tsx";
import { DateRangePicker } from "./date-range-picker.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "20rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;
const MARCH_2026 = new Date(2026, 2, 1);

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="range-report" style={label}>
        Report period
      </label>
      <DateRangePicker id="range-report" defaultMonth={MARCH_2026} />
    </div>
  );
}

export function WithPresets() {
  return (
    <div style={field}>
      <DateRangePicker
        aria-label="Report period"
        defaultMonth={MARCH_2026}
        presets={({ setRange }) => (
          <>
            <Button
              variant="ghost"
              tone="neutral"
              size="sm"
              onClick={() => setRange({ from: new Date(2026, 2, 1), to: new Date(2026, 2, 7) })}
            >
              First week
            </Button>
            <Button
              variant="ghost"
              tone="neutral"
              size="sm"
              onClick={() => setRange({ from: new Date(2026, 2, 1), to: new Date(2026, 2, 31) })}
            >
              Whole month
            </Button>
          </>
        )}
      />
    </div>
  );
}

export function ControlledAndClearable() {
  const [range, setRange] = useState<CalendarRange>({
    from: new Date(2026, 2, 10),
    to: new Date(2026, 2, 14),
  });
  return (
    <div style={field}>
      <DateRangePicker aria-label="Stay" value={range} onValueChange={setRange} clearable />
      <span style={{ fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" }}>
        {range.from && range.to
          ? `${range.from.toDateString()} to ${range.to.toDateString()}`
          : "No dates chosen"}
      </span>
    </div>
  );
}

export function LocalizedWithLimits() {
  return (
    <div style={field}>
      <DateRangePicker
        aria-label="Zeitraum"
        locale="de-DE"
        placeholder="Zeitraum wählen"
        popupLabel="Zeitraum wählen"
        defaultMonth={MARCH_2026}
        minDate={new Date(2026, 2, 5)}
        maxDate={new Date(2026, 3, 20)}
        weekStartsOn={1}
      />
    </div>
  );
}
