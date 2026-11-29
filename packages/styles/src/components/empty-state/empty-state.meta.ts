import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "EmptyState",
  category: "feedback",
  description:
    "Fills an empty list, table, search result or first-run screen with an icon, an explanation and the next step. Use ErrorState when loading failed.",
  parts: ["EmptyState"],
  a11y: [
    "The title is a real heading; set `headingLevel` so it fits the page outline.",
    "The icon slot is aria-hidden. If the illustration carries information, put that information in the description.",
    "It is static content, not a live region. When the list becomes empty after a user action (for example a filter), move focus or announce the change separately.",
    "Server-safe as long as the actions you pass carry no handlers.",
  ],
  cssVars: {
    "--jp-empty-state-max-width": "Maximum width of the content. Defaults to --jp-container-sm.",
  },
  usage: {
    do: [
      "Say why it is empty and offer one clear primary action.",
      "Use a different message for a filtered-to-nothing list than for a first-run list.",
    ],
    dont: ["Don't use it for errors; use ErrorState.", "Don't offer more than two actions."],
  },
  related: ["ErrorState", "Card", "Button"],
  playground: {
    props: { title: "No projects yet", description: "Create a project to get started." },
  },
});
