import { Gauge } from "./gauge.tsx";

const CPU_ZONES = [
  { upTo: 60, tone: "success", label: "Healthy" },
  { upTo: 85, tone: "warning", label: "Busy" },
  { upTo: 100, tone: "danger", label: "Saturated" },
] as const;

export function CpuUsage() {
  return <Gauge label="CPU usage" value={42} thresholds={CPU_ZONES} formatValue={(n) => `${n}%`} />;
}

export function Saturated() {
  return <Gauge label="CPU usage" value={93} thresholds={CPU_ZONES} formatValue={(n) => `${n}%`} />;
}

export function CustomRange() {
  return (
    <Gauge
      label="Support satisfaction score"
      value={4.3}
      min={1}
      max={5}
      thresholds={[
        { upTo: 2.5, tone: "danger", label: "Poor" },
        { upTo: 4, tone: "warning", label: "Fair" },
        { upTo: 5, tone: "success", label: "Good" },
      ]}
    />
  );
}

export function WithoutZones() {
  return <Gauge label="Storage used" value={68} formatValue={(n) => `${n}%`} />;
}
