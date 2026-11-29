/**
 * Every docs example renders on the server and the client and passes axe, like the component
 * examples in packages/styles/src/manifest.test.tsx.
 */
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../../tools/axe.ts";
import { EXAMPLE_FILES, EXAMPLES } from "./examples.ts";

describe("docs examples", () => {
  it("lists every file in the examples folder", () => {
    expect(EXAMPLES.map((example) => example.file).sort()).toEqual([...EXAMPLE_FILES].sort());
  });

  it("imports only from the public entry point, so the source can be pasted into an app", () => {
    for (const example of EXAMPLES) {
      const specifiers = [...example.source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
      for (const specifier of specifiers) {
        expect(specifier, example.file).toMatch(/^(@jplimack\/styles(\/[a-z/]+)?|react)$/);
      }
    }
  });
});

describe.each(EXAMPLES)("$title", ({ Component }) => {
  it("renders on the server", () => {
    expect(renderToString(<Component />)).not.toBe("");
  });

  it("renders on the client without accessibility violations", async () => {
    const { container } = render(<Component />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
