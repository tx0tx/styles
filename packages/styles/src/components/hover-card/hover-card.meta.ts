import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "HoverCard",
  category: "overlays",
  description:
    "A rich preview that appears when a link is hovered or focused, such as a profile summary or a page excerpt. It enhances a link for sighted users and never replaces the destination.",
  parts: ["HoverCard", "HoverCardTrigger", "HoverCardContent"],
  a11y: [
    "The trigger is a real link, so it stays in the tab order and Enter follows it. The card opens on hover and on keyboard focus and closes on blur, pointer leave and Escape.",
    "The card is deliberately not announced or navigable by screen readers, and it never opens on touch, so everything it shows must also be available at the link's destination.",
    "Do not put essential information, links or controls in the card; use Popover for content users must act on.",
    "The trigger needs a meaningful `href` and link text that makes sense without the preview.",
  ],
  cssVars: {
    "--jp-hover-card-radius": "Corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Preview the destination of a link: a person, a repository, a documentation page.",
      "Keep the card short and scannable: a name, one line of context, a couple of facts.",
    ],
    dont: [
      "Don't hide actions or the only copy of information in the card.",
      "Don't use it for an icon or button hint; use Tooltip.",
    ],
  },
  related: ["Tooltip", "Popover"],
});
