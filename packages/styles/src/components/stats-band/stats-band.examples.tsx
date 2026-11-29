import { StatsBand } from "./stats-band.tsx";

export function Default() {
  return (
    <StatsBand
      aria-label="Platform at a glance"
      stats={[
        { value: "99.99%", label: "Uptime over the last 12 months" },
        { value: "4,000+", label: "Teams shipping with us" },
        { value: "38 ms", label: "Median response time" },
        { value: "31", label: "Regions worldwide" },
      ]}
    />
  );
}

export function SubtleThree() {
  return (
    <StatsBand
      tone="subtle"
      aria-label="Customer results"
      stats={[
        { value: "2.4x", label: "Faster releases, median" },
        { value: "62%", label: "Fewer rollbacks" },
        { value: "11 min", label: "Average time to first deploy" },
      ]}
    />
  );
}

export function Accent() {
  return (
    <StatsBand
      tone="accent"
      aria-label="Community"
      stats={[
        { value: "180k", label: "Developers in the community" },
        { value: "9,200", label: "Open-source integrations" },
      ]}
    />
  );
}
