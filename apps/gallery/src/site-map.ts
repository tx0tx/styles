import type { Category } from "@jplimack/styles";
import { ROUTE as PICKER_ROUTE } from "./theme-picker/picker-state.ts";

/** One non-component gallery page, as the sidebar, search palette and landing page list it. */
export interface SitePage {
  path: string;
  label: string;
  description: string;
}

export const DOCS_PAGES: readonly SitePage[] = [
  {
    path: "/docs/getting-started",
    label: "Getting started",
    description: "Install the package, load the styles and render a first component.",
  },
  {
    path: "/docs/project",
    label: "Using it in a project",
    description: "Pick your setup and see the exact files to create or edit.",
  },
  {
    path: "/docs/theming",
    label: "Theming",
    description:
      "Change the seed colours, radius, fonts and density, or scope a theme to one region.",
  },
  {
    path: "/docs/examples",
    label: "Examples",
    description: "Realistic compositions built only from library components, ready to copy.",
  },
  {
    path: "/docs/recipes",
    label: "Page recipes",
    description: "Whole pages built from library components, with the code to copy.",
  },
  {
    path: "/docs/mcp",
    label: "MCP server",
    description: "Give a coding agent the library's props, tokens, examples and voice.",
  },
];

export const EXPLORE_PAGES: readonly SitePage[] = [
  {
    path: PICKER_ROUTE,
    label: "Theme picker",
    description: "Compare theme directions side by side on real components.",
  },
];

export const FOUNDATION_PAGES: readonly SitePage[] = [
  {
    path: "/foundations/tokens",
    label: "Tokens",
    description: "Every design token, with its light and dark value.",
  },
];

export const BRAND_PAGES: readonly SitePage[] = [
  { path: "/brand", label: "Overview", description: "The story and values behind the brand." },
  {
    path: "/brand/logo",
    label: "Logo",
    description: "One mark in three versions, with SVG and PNG downloads.",
  },
  {
    path: "/brand/colour",
    label: "Colour",
    description: "Every brand colour as a token, with light and dark values.",
  },
  {
    path: "/brand/typography",
    label: "Typography",
    description: "Three type roles on one scale.",
  },
  {
    path: "/brand/voice",
    label: "Voice and tone",
    description: "How the interface speaks, and the words to prefer or avoid.",
  },
  {
    path: "/brand/iconography",
    label: "Iconography",
    description: "Icon grid, stroke, sizes and colour, and every icon the components draw.",
  },
  {
    path: "/brand/imagery",
    label: "Imagery",
    description: "Frame ratios and how to compose images.",
  },
  {
    path: "/brand/motion",
    label: "Motion",
    description: "Duration and easing tokens, played live, and what reduced motion does.",
  },
  {
    path: "/brand/layout",
    label: "Layout and spacing",
    description: "The spacing scale, radii, container widths and breakpoints.",
  },
  {
    path: "/brand/applications",
    label: "Applications",
    description: "Social cards, favicons, app icons, email signatures, slides and documents.",
  },
  {
    path: "/brand/downloads",
    label: "Downloads",
    description: "Logos, icons, the social card and one zip of everything.",
  },
];

/** A category slug as a sentence-case heading: `data-display` becomes `Data display`. */
export function categoryLabel(category: Category): string {
  const words = category.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The gallery route of one component page. */
export function componentPath(slug: string): string {
  return `/components/${slug}`;
}
