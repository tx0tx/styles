import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Section",
  category: "layout",
  description:
    "A full-width vertical page band with a padding scale and a background tone. Stack Sections to build marketing pages and long documents.",
  parts: ["Section"],
  a11y: [
    "Renders a <section>, which is only exposed as a region landmark when it has an accessible name. Add `aria-labelledby` pointing at its heading when it should be navigable.",
    "The inverted tone swaps --jp-color-fg and --jp-color-bg, so contrast matches the page in both colour schemes. Check any coloured content placed inside it.",
  ],
  cssVars: {
    "--jp-section-padding": "Block padding. Overrides the value chosen by `padding`.",
  },
  usage: {
    do: [
      "Put a Container inside the Section to limit line length while the background stays full width.",
    ],
    dont: [
      "Don't use the inverted tone for large amounts of body text; reserve it for calls to action and callouts.",
    ],
  },
  related: ["Container", "Stack"],
  playground: { children: "A page band." },
});
