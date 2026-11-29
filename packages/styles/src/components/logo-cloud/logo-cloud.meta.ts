import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "LogoCloud",
  category: "marketing",
  description:
    "A band of customer or partner logos as a centred row or a bordered grid, with an optional grayscale-until-hover treatment.",
  a11y: [
    'Logos are exposed as a list; give each image or SVG an accessible name (`alt` or `role="img"` with `aria-label`) that is the company name.',
    "Pass `aria-label` or `aria-labelledby` on LogoCloud when the caption in `title` is not enough to name the region.",
    "The grayscale treatment is purely visual and is switched off under forced colours and on devices without hover; focus within a logo also restores colour.",
    "Logos that are links need their own visible focus style; the cloud outlines a logo that contains the focused element.",
  ],
  cssVars: {
    "--jp-logo-cloud-padding": "Vertical padding of the band.",
    "--jp-logo-cloud-gap": "Row and column gap in the `row` variant.",
    "--jp-logo-cloud-logo-height": "Rendered height of each logo. Defaults to --jp-space-8.",
    "--jp-logo-cloud-color":
      "Colour logos that use currentColor are drawn in. Defaults to --jp-color-fg.",
  },
  usage: {
    do: [
      "Use single-colour logos on a transparent background that draw in currentColor.",
      "Keep to six to twelve logos; fewer reads as thin, more as noise.",
    ],
    dont: [
      "Don't show logos without permission from the company.",
      "Don't use grayscale on logos that are the only way a visitor recognises a brand's colours.",
    ],
  },
  related: ["Marquee", "Testimonial", "StatsBand"],
  playground: { props: { variant: "row", grayscale: true, title: "Trusted by teams at" } },
});
