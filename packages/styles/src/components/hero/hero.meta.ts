import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Hero",
  category: "marketing",
  description:
    "The opening band of a marketing page: eyebrow, headline, description, actions and a visual, in centred, split, full-bleed media and email-capture layouts.",
  parts: ["Hero", "HeroEyebrow", "HeroTitle", "HeroDescription", "HeroActions", "HeroMedia"],
  a11y: [
    "HeroTitle renders a real heading, level 1 by default; set `level` when the hero is not the page's main heading.",
    'Media passed to `media` is not described for you: give informative images an `alt` and decorative ones `alt=""`.',
    "In `media-background` the scrim is built from the page background, so the copy keeps its contrast in light and dark; under forced colours the scrim is replaced by a solid panel.",
    "Put a label on any form passed to `form`; a placeholder is not a label.",
  ],
  cssVars: {
    "--jp-hero-padding":
      "Vertical padding of the band. Defaults to a space token that grows with width.",
    "--jp-hero-copy-max": "Maximum width of the copy column in centred layouts. Defaults to 48rem.",
    "--jp-hero-tracking": "Letter spacing of the headline. Defaults to -0.025em.",
    "--jp-hero-media-ratio": "Aspect ratio of HeroMedia. Defaults to 4 / 3.",
    "--jp-hero-media-radius": "Corner radius of HeroMedia. Defaults to --jp-radius-xl.",
  },
  usage: {
    do: [
      "Use one Hero per page, near the top, with a single solid Button as the primary action.",
      "Use `split` when you have a product screenshot, `with-form` when the one goal is an email.",
    ],
    dont: [
      "Don't put long paragraphs in HeroDescription; two sentences is the limit.",
      "Don't use `media-background` with an image that has no visual calm area behind the copy.",
    ],
  },
  related: ["Section", "Button", "Newsletter", "CTA"],
  playground: { props: { variant: "centered" }, children: "Ship faster with fewer surprises" },
});
