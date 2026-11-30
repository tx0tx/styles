import { defineBrand } from "./define.ts";
import { JPlimackLockup, JPlimackMark, JPlimackWordmark } from "./jplimack-logos.tsx";

/** The default brand. Artwork and copy are placeholders until final assets exist. */
export const jplimack = defineBrand({
  name: "JPlimack",
  tagline: "Software that stays out of your way.",
  story:
    "JPlimack builds tools for people who run real systems: trading desks, hardware fleets, tax filings. The work is serious, so the interface is calm. Every screen should make the next action obvious and the current state impossible to misread.",
  placeholder: true,
  values: [
    {
      title: "Clear",
      description: "Say what is happening in plain words. Show the number, not an adjective.",
    },
    {
      title: "Calm",
      description:
        "Colour and motion are signals. If nothing needs attention, nothing asks for it.",
    },
    {
      title: "Precise",
      description:
        "Align to the grid, use the scale, keep the same word for the same thing everywhere.",
    },
    {
      title: "Fast",
      description: "Respect people's time: quick to load, quick to scan, quick to act.",
    },
  ],
  logos: [
    {
      variant: "primary",
      label: "Primary lockup",
      usage: "The default. Use it wherever there is room: site headers, documents, slides.",
      minWidth: 120,
      Artwork: JPlimackLockup,
    },
    {
      variant: "mark",
      label: "Mark",
      usage: "For small or square spaces: favicons, app icons, avatars, tight headers.",
      minWidth: 20,
      Artwork: JPlimackMark,
    },
    {
      variant: "wordmark",
      label: "Wordmark",
      usage:
        "When the mark already appears nearby, or on a busy background where the tile would compete.",
      minWidth: 88,
      Artwork: JPlimackWordmark,
    },
  ],
  logoRules: {
    clearSpace: "Keep empty space equal to half the mark's height on every side.",
    misuse: [
      "Don't stretch, rotate or skew the logo.",
      "Don't recolour the mark outside ink, paper or the signal cyan.",
      "Don't add shadows, outlines or gradients.",
      "Don't place the logo on a background that fails contrast with it.",
      "Don't rebuild the wordmark in another typeface.",
    ],
  },
  colors: [
    {
      token: "color-fg",
      name: "Ink",
      usage:
        "Body text, headings, the primary button, links and the logo mark. Ink is the brand's main colour.",
    },
    { token: "color-bg", name: "Paper", usage: "Warm off-white page background." },
    {
      token: "color-ring",
      name: "Signal",
      usage:
        "Cyan-teal, kept for state: the selected item, the active tab and the focus ring. It never fills a button.",
    },
    { token: "color-surface", name: "Surface", usage: "Cards, panels and inputs." },
    { token: "color-fg-muted", name: "Muted ink", usage: "Secondary text, captions and metadata." },
    { token: "color-border", name: "Line", usage: "Dividers and outlines." },
    { token: "color-success", name: "Success", usage: "Completed, healthy, profitable." },
    { token: "color-warning", name: "Warning", usage: "Needs attention soon." },
    { token: "color-danger", name: "Danger", usage: "Errors, losses and destructive actions." },
    { token: "color-info", name: "Info", usage: "Neutral notices." },
  ],
  typography: [
    {
      role: "display",
      token: "font-display",
      name: "Inter Tight",
      usage: "Headlines and heroes. Bold, with tight tracking.",
      specimen: "Software that stays out of your way.",
    },
    {
      role: "body",
      token: "font-sans",
      name: "Inter Tight",
      usage:
        "Interface and body text. Regular for reading; labels are semibold, small and uppercase.",
      specimen: "Every screen should make the next action obvious.",
    },
    {
      role: "mono",
      token: "font-mono",
      name: "JetBrains Mono",
      usage: "Code, identifiers and figures that need to line up.",
      specimen: "make ci  ·  0.1.0  ·  1,284.50",
    },
  ],
  voice: {
    summary:
      "Direct, specific and human. We write the way a capable colleague talks: no hype, no hedging.",
    principles: [
      {
        title: "Lead with the point",
        description: "Put the outcome first and the detail after.",
        do: "Your export is ready. It has 1,204 rows.",
        dont: "We're pleased to let you know that the export process you started has now finished.",
      },
      {
        title: "Be specific",
        description: "Name the thing and give the number.",
        do: "Payment failed: the card was declined.",
        dont: "Something went wrong. Please try again later.",
      },
      {
        title: "Use plain words",
        description: "Choose the word a customer would use.",
        do: "Delete project",
        dont: "Initiate project decommissioning",
      },
      {
        title: "Stay calm",
        description: "No exclamation marks, no alarm unless there is real danger.",
        do: "Saved.",
        dont: "Awesome! Your changes were saved successfully!",
      },
    ],
    vocabulary: {
      prefer: ["sign in", "delete", "set up", "choose", "you"],
      avoid: ["login (as a verb)", "terminate", "leverage", "simply", "users"],
    },
  },
  iconography: [
    "Line icons on a 24px grid with a 2px stroke and rounded joins.",
    "Icons inherit the text colour; never colour an icon without colouring its label.",
    "An icon without a visible label needs an accessible name.",
  ],
  imagery: [
    "Prefer real product screens and real data over stock photography.",
    "Crop tight and keep one subject per image.",
    "Avoid text baked into images; set it in type so it stays searchable and translatable.",
  ],
  motion: [
    "Motion explains a change of state; it is never decoration.",
    "Use --jp-duration-fast for feedback and --jp-duration-normal for elements entering.",
    "Honour reduced-motion settings: the library does this for its own components.",
  ],
  layout: [
    "Take every gap from the spacing scale: --jp-space-* steps, never ad-hoc pixels.",
    "Pages sit in one of four container widths; running text stays within --jp-container-sm.",
    "Group with space first and lines second: a divider is the last resort.",
  ],
});
