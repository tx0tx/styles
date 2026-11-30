import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Tabs",
  category: "navigation",
  description:
    "Switches between views of related content in place. Each Tab's `value` matches a TabsPanel's `value`.",
  parts: ["Tabs", "TabsList", "Tab", "TabsPanel"],
  a11y: [
    "Implements the WAI-ARIA tabs pattern: role=tablist, tab and tabpanel with the right aria-selected and aria-controls.",
    "Arrow keys move between tabs; Home and End jump to the first and last; Tab moves into the active panel.",
    "Give TabsList an `aria-label` that says what the tabs switch between.",
    "Tabs change content, not the URL. For page-level navigation use links in a nav.",
  ],
  cssVars: {
    "--jp-tabs-radius": "Corner radius of the pills track. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Keep labels to one or two words.",
      "Use `pills` for filters and view switchers, `underline` for page sections.",
    ],
    dont: ["Don't use more tabs than fit on one line; move extras into a Select or menu."],
  },
  related: ["Select"],
  playground: { props: { defaultValue: "overview" } },
});
