import type { ComponentType } from "react";

const components = import.meta.glob<Record<string, ComponentType>>("./examples/*.tsx", {
  eager: true,
});
const sources = import.meta.glob<string>("./examples/*.tsx", {
  eager: true,
  query: "?raw",
  import: "default",
});

export interface DocExample {
  file: string;
  title: string;
  description: string;
  Component: ComponentType;
  /** The file as written. It imports from `@jplimack/styles`, so it can be pasted into an app. */
  source: string;
}

const ENTRIES = [
  {
    file: "sign-in-form.tsx",
    title: "Sign-in form",
    description:
      "Validation on submit with an error summary, per-field errors and a remember-me checkbox.",
  },
  {
    file: "settings-section.tsx",
    title: "Settings section",
    description: "A card with grouped switches, a labelled select and a save confirmation.",
  },
  {
    file: "dashboard-header.tsx",
    title: "Dashboard header with stats",
    description: "A page header with actions above a responsive grid of stat cards.",
  },
  {
    file: "confirm-delete.tsx",
    title: "Confirmation flow",
    description: "An alert dialog guards a destructive action, then a toast offers undo.",
  },
  {
    file: "data-entry-form.tsx",
    title: "Data-entry form",
    description:
      "Required and optional fields, hints, and a form error summary that links to each problem.",
  },
] as const;

function lookup<Value>(modules: Record<string, Value>, file: string): Value {
  const value = modules[`./examples/${file}`];
  if (value === undefined) throw new Error(`docs example ${file} is missing`);
  return value;
}

export const EXAMPLES: DocExample[] = ENTRIES.map((entry) => {
  const [Component] = Object.values(lookup(components, entry.file));
  if (!Component) throw new Error(`docs example ${entry.file} exports no component`);
  return { ...entry, Component, source: lookup(sources, entry.file) };
});

/** Files in the examples folder, so a test can fail when one is not listed above. */
export const EXAMPLE_FILES: string[] = Object.keys(components).map((path) =>
  path.replace("./examples/", ""),
);
