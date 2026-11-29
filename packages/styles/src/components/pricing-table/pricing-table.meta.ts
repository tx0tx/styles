import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "PricingTable",
  category: "marketing",
  description:
    "A row of pricing plans with name, price, feature checklist and call to action, a featured highlight, and an optional monthly/yearly billing switch.",
  parts: ["PricingTable", "PricingPlan"],
  a11y: [
    "Plans render as a list, and each plan name is a real heading; set `level` on PricingTable and PricingPlan to fit the page outline.",
    'Included and excluded features differ by icon shape, by strike-through on excluded ones and by hidden text ("Included:" / "Not included:"), never by colour alone. Translate those strings through `includedLabel` and `excludedLabel`.',
    "The billing switch is a group of toggle buttons named by `toggleLabel`; the pressed button is announced as pressed. The price that does not apply is removed from the accessibility tree.",
    "A featured plan is marked by a text badge as well as a border, and under forced colours the border becomes an outline.",
    "Give each plan's call to action a label that includes the plan name when buttons repeat, e.g. via `aria-label`.",
  ],
  cssVars: {
    "--jp-pricing-table-padding": "Vertical padding of the section.",
    "--jp-pricing-table-gap": "Gap between plans.",
    "--jp-pricing-plan-radius": "Corner radius of a plan. Defaults to --jp-radius-xl.",
  },
  usage: {
    do: [
      "Show three plans at most, with one `featured`, and keep feature lists parallel so plans compare line by line.",
      "Pass `yearlyPrice` only on plans whose price changes with the billing period.",
    ],
    dont: [
      "Don't feature more than one plan.",
      "Don't rely on a green tick and a grey cross alone to show what is included.",
    ],
  },
  related: ["CTA", "FeatureGrid", "ToggleGroup", "Card"],
});
