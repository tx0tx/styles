/**
 * Generated suites: every example of every component must render on the
 * client, render on the server, pass axe, and pass axe with each popup open.
 * Adding a component folder adds its examples here automatically.
 */
import { cleanup, render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../tools/axe.ts";
import { openPopup, popupTriggers } from "../../../tools/popups.ts";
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

function countPopups(Example: ComponentType): number {
  const { container } = render(<Example />);
  const count = popupTriggers(container).length;
  cleanup();
  return count;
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

    const popupCount = countPopups(Example);
    for (let index = 0; index < popupCount; index++) {
      it(`passes axe with popup ${index + 1} of ${popupCount} open`, async () => {
        const user = userEvent.setup();
        const { container } = render(<Example />);
        const trigger = popupTriggers(container)[index];
        if (!trigger) throw new Error(`expected popup ${index + 1} to exist`);
        await openPopup(user, trigger);
        expect(await axeViolations(document.body)).toEqual([]);
      });
    }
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

function publishedCode(slug: string, example: string): string {
  const code = manifest.components
    .find((candidate) => candidate.slug === slug)
    ?.examples.find((candidate) => candidate.name === example)?.code;
  if (code === undefined) throw new Error(`no ${slug} example ${example}`);
  return code;
}

it("keeps type-only library imports in published examples", () => {
  expect(publishedCode("data-table", "LoadingDeployments")).toContain(
    'import { DataTable, type DataTableColumn } from "@jplimack/styles";',
  );
});

it("publishes the shared declarations an example needs, with their imports", () => {
  expect(publishedCode("data-table", "InvoicesWithSearchAndSelection")).toContain(
    'import { Badge, DataTable, type DataTableColumn } from "@jplimack/styles";',
  );
  const loading = publishedCode("data-table", "LoadingDeployments");
  expect(loading).toContain("type Deployment = ");
  expect(loading).toContain("const deployments = ");
});

it("publishes a declaration that sits between examples with the example that uses it", () => {
  expect(publishedCode("bar-chart", "HorizontalRanked")).toContain("const TICKETS = ");
  expect(publishedCode("bar-chart", "Stacked")).not.toContain("TICKETS");
});

const playgroundModules = import.meta.glob<{ Playground: ComponentType<Record<string, unknown>> }>(
  "./components/*/*.playground.tsx",
  { eager: true },
);
const composed = manifest.components.filter((component) => "playgroundJsx" in component);

function playgroundComponent(slug: string): ComponentType<Record<string, unknown>> {
  const Playground = playgroundModules[`./components/${slug}/${slug}.playground.tsx`]?.Playground;
  if (!Playground)
    throw new Error(
      `manifest lists a playground for ${slug} but ${slug}.playground.tsx does not export Playground`,
    );
  return Playground;
}

it("has at least one composed playground", () => {
  expect(composed.length).toBeGreaterThan(0);
});

describe.each(composed)("$name playground", (component) => {
  const Playground = playgroundComponent(component.slug);
  const props: Record<string, unknown> =
    (component as { playground?: { props?: Record<string, unknown> } }).playground?.props ?? {};

  it("renders on the server", () => {
    expect(renderToString(<Playground {...props} />)).not.toBe("");
  });

  it("renders on the client without accessibility violations", async () => {
    const { container } = render(<Playground {...props} />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
