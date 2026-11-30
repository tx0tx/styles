import { describe, expect, it } from "vitest";
import text from "../llms.generated.txt?raw";
import manifest from "../manifest.generated.json" with { type: "json" };
import tokens from "./tokens/tokens.generated.json" with { type: "json" };

const lines = text.split("\n");

describe("llms.txt", () => {
  it("llms.txt lists every component with its import", () => {
    expect(text.startsWith("# @jplimack/styles\n\n> ")).toBe(true);
    for (const component of manifest.components) {
      const entry = lines.some(
        (line) =>
          line.startsWith(`- **${component.name}**: `) && line.includes(`\`${component.import}\``),
      );
      expect(entry, component.name).toBe(true);
    }
  });

  it("llms.txt lists the semantic tokens and no primitives", () => {
    for (const token of tokens) {
      if (token.tier === "semantic") {
        expect(text, token.cssVar).toContain(`\`${token.cssVar}\``);
      }
      if (token.tier === "primitive") {
        expect(text, token.cssVar).not.toContain(`\`${token.cssVar}\``);
      }
    }
  });
});
