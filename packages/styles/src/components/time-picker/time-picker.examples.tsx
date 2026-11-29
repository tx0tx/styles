import { useState } from "react";
import { TimePicker } from "./time-picker.tsx";

const field = { display: "grid", gap: "0.375rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;
const help = { fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" } as const;

export function Basic() {
  return (
    <div style={field}>
      <span id="time-start" style={label}>
        Start time
      </span>
      <TimePicker aria-labelledby="time-start" defaultValue="09:30" />
    </div>
  );
}

export function TwelveHourWithSeconds() {
  return (
    <div style={field}>
      <TimePicker aria-label="Alarm" hourCycle={12} showSeconds defaultValue="18:05:30" />
    </div>
  );
}

export function StepAndLimits() {
  const [time, setTime] = useState<string | null>("09:00");
  return (
    <div style={field}>
      <TimePicker
        aria-label="Appointment"
        value={time}
        onValueChange={setTime}
        step={15}
        min="08:00"
        max="17:30"
      />
      <span style={help}>Quarter-hour slots between 08:00 and 17:30. Stored: {time}</span>
    </div>
  );
}

export function Translated() {
  return (
    <div style={field}>
      <TimePicker
        aria-label="Hora de inicio"
        hourCycle={12}
        defaultValue="14:20"
        labels={{
          hour: "Horas",
          minute: "Minutos",
          second: "Segundos",
          period: "a. m. o p. m.",
          am: "a. m.",
          pm: "p. m.",
        }}
      />
    </div>
  );
}

export function Invalid() {
  return (
    <div style={field}>
      <TimePicker aria-label="Closing time" invalid aria-describedby="time-invalid-help" />
      <span id="time-invalid-help" style={{ ...help, color: "var(--jp-color-danger)" }}>
        Enter a closing time.
      </span>
    </div>
  );
}
