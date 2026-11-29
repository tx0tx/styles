import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Portal",
  category: "utilities",
  description:
    "Renders its children into a different DOM node, by default document.body, so they escape clipping and stacking contexts. Safe to server-render: it outputs nothing until the client mounts.",
  a11y: [
    "Portalled content keeps its place in the React tree for context and events, but its DOM position changes. Reading order and Tab order follow the DOM, so move focus into the content yourself when it opens (see FocusTrap).",
    "The content is absent from server HTML, so it is not available to crawlers or no-JavaScript users.",
  ],
  usage: {
    do: [
      "Pass `container` to keep portalled content inside a themed subtree so it inherits that theme's tokens.",
      "Use it for custom overlays; Dialog, Select and SplitButton already portal themselves.",
    ],
    dont: [
      "Don't portal content that must be present on first paint.",
      "Don't nest it inside content that unmounts on blur if the portalled child needs focus.",
    ],
  },
  related: ["FocusTrap", "Dialog"],
});
