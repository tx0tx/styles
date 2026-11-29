import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Stat",
  category: "data-display",
  description:
    "A KPI tile with a label, a headline value, a trend delta and an optional sparkline. Use it for dashboards and summaries.",
  parts: ["Stat", "StatLabel", "StatValue", "StatDelta", "StatHelp"],
  a11y: [
    'Direction is stated three ways: an arrow icon, hidden text before the amount ("Increased by 12%") and the colour. Colour is never the only signal. Translate the hidden text through `labels`.',
    "`positiveIsGood={false}` flips only the good/bad colour, never the arrow, so a falling cost shows a down arrow in the success colour.",
    "The sparkline slot is hidden from assistive technology; the figures beside it must carry the meaning.",
    "Server-safe: no client JavaScript.",
  ],
  cssVars: {
    "--jp-stat-radius": "Corner radius. Defaults to --jp-radius-lg.",
    "--jp-stat-padding": "Inner spacing. Defaults to --jp-space-4.",
  },
  usage: {
    do: [
      'Put the unit in the value ("$48.2k", "99.95%") so it is read with the number.',
      'Use StatHelp to say what the delta compares against, such as "vs last month".',
    ],
    dont: [
      "Don't use `positiveIsGood={false}` to hide a bad trend; it only changes which colour means good.",
    ],
  },
  related: ["Card", "Badge", "Progress"],
});
