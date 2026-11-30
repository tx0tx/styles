import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ColorSwatch",
  category: "brand",
  description:
    "One colour as a chip with its name, token, resolved values and usage. Use it in brand books and token docs; group several with Palette.",
  parts: ["ColorSwatch"],
  a11y: [
    "The chip is decorative (`aria-hidden`); the name, code and values carry the information as text.",
    "Pass resolved values as text so they are read and can be copied; colour alone conveys nothing to a screen reader.",
    "In forced-colours mode the chip keeps its real colour (`forced-color-adjust: none`).",
  ],
  cssVars: {
    "--jp-color-swatch-value": "The chip colour. Set by the `color` prop.",
    "--jp-color-swatch-height":
      "Chip height. Defaults to --jp-space-20, or --jp-space-12 when compact.",
    "--jp-color-swatch-radius":
      "Chip corner radius. Defaults to --jp-radius-md, or --jp-radius-sm when compact.",
  },
  usage: {
    do: [
      "Pass the token as `color` (`var(--jp-color-accent)`) so the chip follows light, dark and custom themes.",
    ],
    dont: ["Don't use a swatch as a colour picker; it is not interactive."],
  },
  related: ["Palette", "Logo"],
  playground: {
    props: {
      color: "var(--jp-color-accent)",
      name: "Accent",
      code: "--jp-color-accent",
      style: { maxWidth: "14rem" },
    },
  },
});
