import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "LoadingOverlay",
  category: "feedback",
  description:
    "Wraps a region such as a card, table or form and covers it with a spinner while it reloads. The covered content cannot be clicked, focused or read until loading ends.",
  parts: ["LoadingOverlay"],
  a11y: [
    'While `loading`, the content is made inert with the `inert` attribute, so keyboard focus, clicks and the accessibility tree skip it, and the root gets aria-busy="true". The attribute is rendered correctly for both React 18 and React 19.',
    "The spinner is a status region named by `label`, so screen readers announce that loading started. Translate `label`. `message` is read in order after it.",
    "If focus was inside the content when loading starts, the browser moves it to the page; restore focus to a sensible element when loading ends.",
    "Server-safe: no client JavaScript.",
  ],
  cssVars: {
    "--jp-loading-overlay-transparency":
      "Percentage of the page background let through the scrim. Defaults to 30%.",
  },
  usage: {
    do: [
      "Use it for refreshes of data that is already on screen, so the layout stays put.",
      "Add a `message` for waits longer than a few seconds.",
    ],
    dont: [
      "Don't use it for the first load of a region; show Skeleton placeholders instead.",
      "Don't wrap the whole page; the content becomes unreachable for the duration.",
    ],
  },
  related: ["Spinner", "Skeleton", "Progress"],
  playground: { props: { loading: true, message: "Refreshing data" }, children: "Account summary" },
});
