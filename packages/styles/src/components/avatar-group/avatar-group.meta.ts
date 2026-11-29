import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "AvatarGroup",
  category: "data-display",
  description:
    'A row of overlapping Avatars for collaborators or assignees. Past `max`, the rest collapse into a labelled "+N" counter.',
  parts: ["AvatarGroup"],
  a11y: [
    'The group has role=group; give it an `aria-label` such as "Assignees" so the set is announced as one unit.',
    "Each visible Avatar keeps its own accessible name, so hidden people are the only ones not announced.",
    'The "+N" counter is an image with an accessible name from `overflowLabel` (default "3 more"); translate it for other languages.',
    "Server-safe: no client JavaScript of its own.",
  ],
  cssVars: {
    "--jp-avatar-group-radius": "Corner radius of the counter. Defaults to full.",
  },
  usage: {
    do: [
      "Label the group and make `overflowLabel` say what the extra people are.",
      "Offer a way to see everyone, such as a Popover listing the full set, next to the counter.",
    ],
    dont: ["Don't mix sizes; the group's `size` is applied to every avatar."],
  },
  related: ["Avatar", "Badge"],
  playground: { props: { "aria-label": "Team" } },
});
