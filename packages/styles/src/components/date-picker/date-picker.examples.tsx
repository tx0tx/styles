import { useState } from "react";
import { DatePicker } from "./date-picker.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "16rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;
const MARCH_2026 = new Date(2026, 2, 1);

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="date-start" style={label}>
        Start date
      </label>
      <DatePicker id="date-start" defaultMonth={MARCH_2026} />
    </div>
  );
}

export function ClearableAndControlled() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 2, 12));
  return (
    <div style={field}>
      <DatePicker aria-label="Due date" value={date} onValueChange={setDate} clearable />
      <span style={{ fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" }}>
        {date ? date.toDateString() : "No due date"}
      </span>
    </div>
  );
}

export function LocalizedFormat() {
  return (
    <div style={field}>
      <DatePicker
        aria-label="Fecha de entrega"
        locale="es-ES"
        formatOptions={{ dateStyle: "full" }}
        defaultValue={new Date(2026, 2, 12)}
        placeholder="Elige una fecha"
        popupLabel="Elegir fecha"
      />
    </div>
  );
}

export function BookingWindow() {
  return (
    <div style={field}>
      <DatePicker
        aria-label="Check-in"
        defaultMonth={MARCH_2026}
        minDate={new Date(2026, 2, 10)}
        maxDate={new Date(2026, 2, 28)}
        disabledDates={(day) => day.getDay() === 0}
      />
    </div>
  );
}

export function Invalid() {
  return (
    <div style={field}>
      <DatePicker aria-label="Deadline" invalid aria-describedby="date-invalid-help" />
      <span id="date-invalid-help" style={{ fontSize: "0.75rem", color: "var(--jp-color-danger)" }}>
        Choose a deadline.
      </span>
    </div>
  );
}
