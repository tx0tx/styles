import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  type GuideBlock,
  nextLayoutSection,
  stylesheetSections,
  type TailwindSetup,
} from "./guide.ts";
import { setupGuide } from "./setup-guide.ts";

const FIXTURES_DIR = join(import.meta.dirname, "../../../fixtures");
const FIXTURE_FOR: Record<TailwindSetup, string> = {
  none: "no-tailwind",
  "3": "tw3-react18",
  "4": "tw4-react19",
};

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== "");

/** True when every line of `snippet` appears in `file`, in order. Fixtures may add lines. */
function isSubsequence(snippet: string, file: string): boolean {
  const remaining = lines(file);
  let from = 0;
  for (const line of lines(snippet)) {
    const at = remaining.indexOf(line, from);
    if (at === -1) return false;
    from = at + 1;
  }
  return true;
}

function fixtureFile(fixture: string, filename: string): string {
  const shared = filename === "app/layout.tsx" ? "_shared/layout.tsx" : undefined;
  return readFileSync(join(FIXTURES_DIR, shared ?? `${fixture}/${filename}`), "utf8");
}

function files(blocks: GuideBlock[]) {
  return blocks.flatMap((block) =>
    block.kind === "code" && block.filename ? [{ ...block, filename: block.filename }] : [],
  );
}

describe.each(Object.entries(FIXTURE_FOR))("tailwind %s snippets", (setup, fixture) => {
  for (const block of files(stylesheetSections[setup as TailwindSetup].blocks)) {
    it(`${block.filename} matches the ${fixture} fixture`, () => {
      expect(isSubsequence(block.code, fixtureFile(fixture, block.filename))).toBe(true);
    });
  }
});

describe("root layout snippet", () => {
  it("matches the shared fixture layout", () => {
    const layout = files(nextLayoutSection.blocks).find((b) => b.filename === "app/layout.tsx");
    expect(layout && isSubsequence(layout.code, fixtureFile("tw4-react19", "app/layout.tsx"))).toBe(
      true,
    );
  });
});

describe("setupGuide", () => {
  it("numbers the steps and leaves the shadcn aside unnumbered", () => {
    const guide = setupGuide("4", true);
    expect(guide).toContain("## 1. Install");
    expect(guide).toContain("## 2. Load the styles (Tailwind 4)");
    expect(guide).toContain("## Existing shadcn/ui theme");
    expect(guide).toContain("## 3. Light, dark and auto");
    expect(guide).toContain("## 4. Brand it");
  });

  it("never contains a literal token", () => {
    expect(setupGuide("none", false)).toContain("${NODE_AUTH_TOKEN}");
  });
});
