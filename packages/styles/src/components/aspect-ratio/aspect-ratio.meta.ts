import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "AspectRatio",
  category: "layout",
  description:
    "A box that keeps a width-to-height ratio while its media child (image, video, iframe) fills it. Prevents layout shift while media loads.",
  parts: ["AspectRatio"],
  a11y: [
    "Renders a plain <div> with no role; accessible names belong on the media inside, such as `alt` on an image or `title` on an iframe.",
    "Cropping uses object-fit: cover, so keep essential content away from the edges.",
  ],
  cssVars: {
    "--jp-aspect-ratio": "Width divided by height. Set by the `ratio` prop.",
    "--jp-aspect-ratio-radius": "Corner radius. Defaults to 0.",
  },
  usage: {
    do: [
      "Use a muted placeholder background (the default) so empty space is visible while media loads.",
    ],
    dont: ["Don't put tall text content inside; the box won't grow to fit it."],
  },
  related: ["Card", "Container"],
  playground: { props: { ratio: 1.78 } },
});
