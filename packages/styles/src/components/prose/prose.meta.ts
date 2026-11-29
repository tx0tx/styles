import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Prose",
  category: "typography",
  description:
    "A wrapper that styles plain HTML children (headings, paragraphs, lists, links, code, quotes, tables, images) so rendered markdown and CMS content look right with no per-element classes.",
  parts: ["Prose"],
  a11y: [
    "Adds no semantics; the heading levels, list structure and table markup you pass in are what assistive technology sees.",
    "Links are underlined and use the accent text colour for AA contrast.",
    "Give images meaningful `alt` text in the source content; Prose cannot supply it.",
  ],
  usage: {
    do: ["Wrap rendered markdown or CMS output; pass `size` to match the surrounding layout."],
    dont: [
      "Don't use it around UI such as forms or toolbars; its element rules would restyle them.",
    ],
  },
  related: ["Heading", "Text", "List", "Blockquote"],
  playground: { props: { size: "md" }, children: "Long-form content goes here." },
});
