import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "AssetDownload",
  category: "brand",
  description:
    "A link that downloads one brand file (logo, icon, social image, archive) and states its format and size.",
  parts: ["AssetDownload"],
  a11y: [
    "A real <a download>: keyboard and screen readers treat it as a link; its name reads the label, format, detail and action in order.",
    "The preview is hidden from assistive technology; the label must describe the file.",
    "Browsers only honour `download` for same-origin and data: URLs; others open in the tab.",
  ],
  cssVars: {
    "--jp-asset-download-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: ["Say which background a logo file is for in `label`."],
    dont: ["Don't use it for actions that are not a file download; use Button."],
  },
  related: ["Link", "Button", "Logo"],
  playground: {
    props: {
      href: "#",
      filename: "jplimack-mark.svg",
      label: "Mark, for light backgrounds",
      format: "SVG",
      detail: "64 × 64",
    },
  },
});
