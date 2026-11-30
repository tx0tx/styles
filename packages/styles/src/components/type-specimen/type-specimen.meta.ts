import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "TypeSpecimen",
  category: "brand",
  description:
    "A typeface shown with its role, name, font token and a sample line set in it. Use one per face in a brand book's typography section.",
  parts: ["TypeSpecimen"],
  a11y: [
    "Renders a <figure> whose <figcaption> names the face, so the sample is announced with its caption.",
    "`kind` is the typeface's job (display, body or mono); the element keeps its native figure role.",
  ],
  cssVars: {
    "--jp-type-specimen-font": "Font stack of the sample. Set from `token`.",
  },
  usage: {
    do: [
      "Pass the font token, not a font name, so a theme that swaps the face updates the specimen.",
    ],
    dont: ["Don't use a specimen for running text; it is set large on purpose."],
  },
  related: ["Heading", "Text", "Badge"],
  playground: {
    props: {
      kind: "body",
      name: "Inter Tight",
      token: "font-sans",
      sample: "Every screen should make the next action obvious.",
    },
  },
});
