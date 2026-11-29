import { useState } from "react";
import { Calendar, type CalendarRange } from "./calendar.tsx";

const MARCH_2026 = new Date(2026, 2, 1);

export function Single() {
  const [day, setDay] = useState<Date | null>(new Date(2026, 2, 12));
  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <Calendar defaultMonth={MARCH_2026} value={day} onValueChange={setDay} />
      <span style={{ fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" }}>
        {day ? day.toDateString() : "No day selected"}
      </span>
    </div>
  );
}

export function Range() {
  const [range, setRange] = useState<CalendarRange>({
    from: new Date(2026, 2, 10),
    to: new Date(2026, 2, 14),
  });
  return <Calendar mode="range" defaultMonth={MARCH_2026} value={range} onValueChange={setRange} />;
}

export function Multiple() {
  return (
    <Calendar
      mode="multiple"
      defaultMonth={MARCH_2026}
      defaultValue={[new Date(2026, 2, 3), new Date(2026, 2, 17)]}
    />
  );
}

export function MinMaxAndDisabledDates() {
  return (
    <Calendar
      defaultMonth={MARCH_2026}
      minDate={new Date(2026, 2, 5)}
      maxDate={new Date(2026, 2, 25)}
      disabled={(day) => day.getDay() === 0 || day.getDay() === 6}
      weekStartsOn={1}
    />
  );
}

export function TwoMonthsWithWeekNumbers() {
  return <Calendar defaultMonth={MARCH_2026} numberOfMonths={2} showWeekNumbers showOutsideDays />;
}
