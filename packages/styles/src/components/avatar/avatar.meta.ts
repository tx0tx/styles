import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Avatar",
  category: "data-display",
  description:
    "A person or entity picture that falls back to initials on a name-derived colour while the image loads or when it fails. Optionally shows a presence status.",
  parts: ["Avatar"],
  a11y: [
    "The avatar is exposed as an image whose accessible name is `name`; the picture and initials are decorative.",
    "`status` renders a StatusDot whose label is read after the name, so presence is never colour-only.",
    "The fallback colour comes from semantic tone tokens and is derived from `name`, so it stays stable between renders and works in light, dark and forced-colors modes.",
    "Inside a link or button, the avatar's name becomes part of that control's name; do not repeat it in visible text next to the avatar unless the avatar is purely decorative context.",
  ],
  cssVars: {
    "--jp-avatar-radius":
      "Corner radius. Defaults to full for circles and --jp-radius-md for squares.",
    "--jp-avatar-font": "Font family of the initials. Defaults to --jp-font-sans.",
  },
  usage: {
    do: [
      "Always pass the full name, even when only initials are visible.",
      "Use `status` for presence and give it a specific label such as Online or Away.",
    ],
    dont: ["Don't use an Avatar for a logo or product image; use a plain image."],
  },
  related: ["AvatarGroup", "StatusDot", "Badge"],
  playground: { props: { name: "Ada Lovelace" } },
});
