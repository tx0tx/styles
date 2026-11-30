/** Shapes for `*.meta.ts` files. `tools/manifest.ts` reads them to build the manifest. */

export const CATEGORIES = [
  "foundations",
  "typography",
  "actions",
  "forms",
  "navigation",
  "overlays",
  "feedback",
  "data-display",
  "layout",
  "marketing",
  "media",
  "charts",
  "brand",
  "utilities",
] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * Subpaths that hold components with an optional peer dependency, so apps
 * that never import them never need that dependency installed.
 */
export const ENTRY_POINTS = ["charts", "charts/financial"] as const;
export type EntryPoint = (typeof ENTRY_POINTS)[number];

export const STYLESHEETS = ["styles", "charts", "marketing"] as const;
export type Stylesheet = (typeof STYLESHEETS)[number];

export interface ComponentMeta {
  /** Exported component name, e.g. `Button`. */
  name: string;
  category: Category;
  /** One or two sentences: what it is and when to reach for it. */
  description: string;
  /** Every exported part, root first. Each needs a `<Part>Props` interface in the component file. */
  parts?: string[];
  /** What the component does for keyboard and screen-reader users, and what the caller must supply. */
  a11y: string[];
  /** Component-tier CSS variables consumers can override. */
  cssVars?: Record<`--jp-${string}`, string>;
  /** Names of related components. */
  related?: string[];
  /** Guidance for people and agents choosing between similar components. */
  usage?: { do?: string[]; dont?: string[] };
  status?: "stable" | "beta";
  /** Import from `@jplimack/styles/<entry>` instead of the main entry. */
  entry?: EntryPoint;
  /**
   * Enables the gallery playground: the root part is rendered with these props
   * and a control is generated for every prop whose type is a string union,
   * boolean, string or number. When `<slug>.playground.tsx` exists, the gallery renders its
   * `Playground` export with these props instead of the bare root; see the component contract.
   */
  playground?: { props?: Record<string, unknown>; children?: string };
}

/** The published stylesheet that carries a component's CSS: chart entries and marketing sections ship apart so apps without them do not download their rules. */
export function stylesheetFor(meta: Pick<ComponentMeta, "entry" | "category">): Stylesheet {
  if (meta.entry !== undefined) return "charts";
  return meta.category === "marketing" ? "marketing" : "styles";
}

export function defineComponent(meta: ComponentMeta): ComponentMeta {
  return meta;
}

/** One prop of a component part, read from its TypeScript interface. */
export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
}

export interface PartDoc {
  name: string;
  /** Native element whose attributes the part also accepts, e.g. `button`. */
  element?: string;
  props: PropDoc[];
}

export interface ExampleDoc {
  /** Exported function name in the examples file. */
  name: string;
  title: string;
  /** Self-contained source, importing from the published package. */
  code: string;
}

/** A component as described in `manifest.generated.json`. */
export interface ComponentDoc extends ComponentMeta {
  /** Folder name, e.g. `theme-toggle`. */
  slug: string;
  /** Import statement for every part. */
  import: string;
  /** Specifier of the component's own stylesheet. */
  css: string;
  /** Specifier of the published stylesheet that carries this component, besides `styles.css` when different. */
  stylesheet: string;
  partDocs: PartDoc[];
  examples: ExampleDoc[];
  /** JSX of `<slug>.playground.tsx` with `{...props}` where the root part's props go. */
  playgroundJsx?: string;
}

/** Hand-written description of a page recipe, listed in `recipes.meta.ts`. */
export interface RecipeMeta {
  slug: string;
  title: string;
  description: string;
}

/** A page recipe as described in `manifest.generated.json`. */
export interface RecipeDoc extends RecipeMeta {
  /** Component names the recipe uses, sorted. */
  components: string[];
  /** Self-contained source, importing from the published package. */
  code: string;
}

export interface Manifest {
  package: string;
  components: ComponentDoc[];
  recipes: RecipeDoc[];
}

/** One design token as published in `tokens.json`. */
export interface TokenRecord {
  /** Name without the `--jp-` prefix, e.g. `color-bg`. */
  name: string;
  cssVar: string;
  tier: "primitive" | "semantic";
  group: string;
  value: string;
  description: string;
  /** Resolved sRGB hex per scheme, for colour tokens. */
  resolved?: { light: string; dark: string };
}
