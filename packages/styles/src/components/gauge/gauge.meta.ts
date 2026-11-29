import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Gauge",
  category: "charts",
  entry: "charts",
  description:
    "A semicircular meter showing one value within a range, with optional status zones coloured by the success, warning and danger tokens. Use it for capacity, health scores and quotas.",
  parts: ["Gauge"],
  a11y: [
    'Renders role="meter" with aria-valuemin, aria-valuemax, aria-valuenow and an aria-valuetext of the formatted value plus the zone label, e.g. "42%, Healthy".',
    "`label` is the accessible name; the drawing is aria-hidden.",
    "Status is always stated in words through the threshold `label`, never by colour alone.",
  ],
  cssVars: {
    "--jp-gauge-size": "Width of the gauge. Defaults to 12rem.",
  },
  usage: {
    do: ["Give every threshold a `label` so status is not conveyed by colour only."],
    dont: [
      "Don't use a gauge for a value that has no meaningful maximum; show a number or Sparkline.",
    ],
  },
  related: ["Progress", "ProgressRing", "Sparkline"],
  playground: { props: { label: "CPU usage", value: 42 } },
});
