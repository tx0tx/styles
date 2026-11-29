import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Link",
  category: "typography",
  description:
    "An anchor with an underline policy and tone, an `external` mode for new-tab links, and a `render` prop for router links.",
  parts: ["Link"],
  a11y: [
    "Renders a native <a>, which is focusable and activated by Enter.",
    "`external` adds a visually hidden hint after the text so screen reader users know the link opens a new tab; translate it with `externalLabel`.",
    'Underlines are the default because colour alone fails WCAG 1.4.1; use `underline="hover"` or `"none"` only where context makes the link obvious.',
    'Link text must describe the destination; avoid "click here".',
    "Needs an `href` (or a `render` element that provides one) to be a real link.",
  ],
  cssVars: {
    "--jp-link-underline-offset": "Distance of the underline from the text. Defaults to 0.2em.",
  },
  usage: {
    do: [
      'Use `render` to hand navigation to your router: `render={<NextLink href="/pricing" />}`.',
      "Set `external` for any link that leaves the app in a new tab.",
    ],
    dont: ["Don't use Link for actions; use Button for things that do not navigate."],
  },
  related: ["Button", "Text"],
  playground: {
    props: { href: "#docs", underline: "always", tone: "accent" },
    children: "Read the docs",
  },
});
