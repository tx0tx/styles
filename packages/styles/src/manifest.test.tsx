/**
 * Generated suites: every example of every component must render on the
 * client, render on the server, and pass axe. Adding a component folder adds
 * its examples here automatically.
 */
import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../tools/axe.ts";
import manifest from "../manifest.generated.json" with { type: "json" };

const exampleModules = import.meta.glob<Record<string, ComponentType>>(
  "./components/*/*.examples.tsx",
  {
    eager: true,
  },
);

function exampleComponent(slug: string, name: string): ComponentType {
  const module = exampleModules[`./components/${slug}/${slug}.examples.tsx`];
  const Example = module?.[name];
  if (!Example)
    throw new Error(`manifest lists ${slug}/${name} but the examples file does not export it`);
  return Example;
}

describe.each(manifest.components)("$name", (component) => {
  it("documents every prop", () => {
    const undocumented = component.partDocs.flatMap((part) =>
      part.props.filter((prop) => !prop.description).map((prop) => `${part.name}.${prop.name}`),
    );
    expect(undocumented).toEqual([]);
  });

  it("imports no internal icon from the package", () => {
    expect(
      component.examples
        .filter((example) =>
          /import \{[^}]*\b\w+Icon\b[^}]*\} from "@jplimack\/styles/.test(example.code),
        )
        .map((example) => example.name),
    ).toEqual([]);
  });

  describe.each(component.examples)("example $name", (example) => {
    const Example = exampleComponent(component.slug, example.name);

    it("renders on the server", () => {
      expect(renderToString(<Example />)).not.toBe("");
    });

    it("renders on the client without accessibility violations", async () => {
      const { container } = render(<Example />);
      expect(await axeViolations(container)).toEqual([]);
    });
  });
});

const LUCIDE_SLUGS = [
  "app-shell",
  "bottom-nav",
  "cta",
  "fab",
  "feature-grid",
  "icon-button",
  "sidebar",
  "timeline",
  "toggle",
  "toggle-group",
  "tree",
  "visually-hidden",
];

it.each(LUCIDE_SLUGS)("%s examples draw decorative 1em lucide icons", (slug) => {
  const component = manifest.components.find((candidate) => candidate.slug === slug);
  if (!component) throw new Error(`no component ${slug}`);
  const icons = component.examples.flatMap((example) => {
    const Example = exampleComponent(slug, example.name);
    return [...render(<Example />).container.querySelectorAll("svg.lucide")];
  });
  expect(icons.length).toBeGreaterThan(0);
  for (const icon of icons) {
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("width")).toBe("1em");
  }
});
