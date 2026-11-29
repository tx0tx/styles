import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ThemeToggle",
  category: "utilities",
  description:
    "A three-way switch for light, dark or the system colour scheme. It reads and sets the mode through ThemeProvider, which remembers the choice.",
  a11y: [
    "Built from native radio inputs in a fieldset, so arrow keys move between options and the group is announced with its legend.",
    "Each option has a text name even when only icons show; override them with `labels` to translate.",
    "Must be rendered under ThemeProvider.",
  ],
  usage: {
    do: [
      "Place it in the header or a settings page.",
      "Add <ThemeScript /> to <head> so the saved choice applies before first paint.",
    ],
    dont: ["Don't offer only light and dark; `auto` respects the visitor's system setting."],
  },
  related: ["Button"],
});
