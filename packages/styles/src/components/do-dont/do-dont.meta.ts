import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "DoDont",
  category: "brand",
  description:
    "Guidance marked as the right or the wrong way, with an optional visual example. Use pairs in brand books, usage docs and writing guides.",
  parts: ["DoDont"],
  a11y: [
    "The kind is stated in text (Do / Don't), never by colour alone; the icon is hidden from assistive technology.",
    "Translate the tag with `label`.",
    "An `example` is content: give images inside it alt text.",
  ],
  cssVars: {
    "--jp-do-dont-radius": "Corner radius. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: ["Pair each don't with the do that replaces it."],
    dont: ["Don't use DoDont for status messages; use Alert or Callout."],
  },
  related: ["Callout", "Alert"],
  playground: { props: { kind: "do" }, children: "Lead with the point." },
});
