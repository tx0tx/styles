import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  chartsSection,
  type GuideBlock,
  type GuideSection,
  mcpClientSections,
  mcpHttpSection,
  nextLayoutSection,
  perComponentCssSection,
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

function codeBlock(section: GuideSection, language: string): Extract<GuideBlock, { kind: "code" }> {
  const block = section.blocks.find(
    (entry): entry is Extract<GuideBlock, { kind: "code" }> =>
      entry.kind === "code" && entry.language === language,
  );
  if (!block) throw new Error(`${section.id}: no ${language} code block`);
  return block;
}

it("the HTTP section uses the server's real port, host and path", () => {
  expect(codeBlock(mcpHttpSection, "sh").code).toBe(
    "npx -y @jplimack/styles-mcp --http --port 3100",
  );
  expect(codeBlock(mcpHttpSection, "json").filename).toBe(".mcp.json");
  expect(JSON.parse(codeBlock(mcpHttpSection, "json").code)).toEqual({
    mcpServers: { "jplimack-styles": { type: "http", url: "http://127.0.0.1:3100/mcp" } },
  });
});

describe.each(Object.entries(FIXTURE_FOR))("tailwind %s snippets", (setup, fixture) => {
  for (const block of files(stylesheetSections[setup as TailwindSetup].blocks)) {
    it(`${block.filename} matches the ${fixture} fixture`, () => {
      expect(isSubsequence(block.code, fixtureFile(fixture, block.filename))).toBe(true);
    });
  }
});

function clientSection(id: string): GuideSection {
  const found = mcpClientSections.find((section) => section.id === id);
  if (!found) throw new Error(`no ${id} section`);
  return found;
}

function clientFile(sectionId: string, filename: string): string {
  const found = files(clientSection(sectionId).blocks).find((block) => block.filename === filename);
  if (!found) throw new Error(`no ${filename} block in the ${sectionId} section`);
  return found.code;
}

describe("VS Code MCP section", () => {
  const vscode = clientSection("vscode");

  it("VS Code leads with the same .mcp.json as Claude Code", () => {
    expect(files(vscode.blocks).map((b) => b.filename)).toEqual([".mcp.json", ".vscode/mcp.json"]);
    expect(clientFile("vscode", ".mcp.json")).toBe(clientFile("claude-code", ".mcp.json"));
    expect(JSON.parse(clientFile("vscode", ".vscode/mcp.json"))).toEqual({
      inputs: [
        {
          type: "promptString",
          id: "github-token",
          description: "GitHub token with read:packages",
          password: true,
        },
      ],
      servers: {
        "jplimack-styles": {
          type: "stdio",
          command: "npx",
          args: ["-y", "@jplimack/styles-mcp"],
          env: { NODE_AUTH_TOKEN: "${input:github-token}" },
        },
      },
    });
  });

  it("VS Code prose names the user-level portable file", () => {
    const prose = vscode.blocks
      .flatMap((block) => (block.kind === "prose" ? [block.text] : []))
      .join("\n");
    expect(prose).toContain("`~/.copilot/mcp-config.json`");
    expect(prose).toContain("editor-managed `.vscode/mcp.json`");
    expect(prose).toContain("secret storage");
  });
});

describe("portable .mcp.json format", () => {
  it("the portable file uses only braced environment references", () => {
    const code = clientFile("claude-code", ".mcp.json");
    expect(JSON.parse(code)).toEqual({
      mcpServers: {
        "jplimack-styles": {
          type: "stdio",
          command: "npx",
          args: ["-y", "@jplimack/styles-mcp"],
          env: { NODE_AUTH_TOKEN: "${NODE_AUTH_TOKEN}" },
        },
      },
    });
    expect(code.includes('"inputs"')).toBe(false);
    expect(code.includes("${input:")).toBe(false);
    expect(code.includes("${env:")).toBe(false);
    // Positive control: the same observer sees these forms where they do appear.
    expect(clientFile("vscode", ".vscode/mcp.json").includes('"inputs"')).toBe(true);
    expect(clientFile("vscode", ".vscode/mcp.json").includes("${input:")).toBe(true);
    expect(clientFile("cursor", ".cursor/mcp.json").includes("${env:")).toBe(true);
  });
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

  it("explains icons before the rules", () => {
    const guide = setupGuide("4", false);
    expect(guide).toContain("\n## Icons\n");
    expect(guide.indexOf("\n## Icons\n")).toBeLessThan(
      guide.indexOf("## Rules for writing UI with this library"),
    );
    expect(guide).toContain('size="1em"');
    expect(guide).toContain("aria-hidden");
  });

  it("says to install lucide-react before pasting examples that import icons", () => {
    expect(setupGuide("none", false)).toContain(
      "The component examples, here and from `styles_get_component`, import their icons from lucide-react, so install it before you paste one that does.",
    );
  });

  it("never contains a literal token", () => {
    expect(setupGuide("none", false)).toContain("${NODE_AUTH_TOKEN}");
  });
});

const PER_COMPONENT_FIRST_SENTENCE =
  "`styles.css` contains every component except charts and marketing sections, which ship in `charts.css` and `marketing.css`.";
const MARKETING_SENTENCE =
  "Marketing sections (`Hero`, `PricingTable`, `FeatureGrid` and the rest of that category) ship in `@jplimack/styles/marketing.css`: import it alongside `styles.css`, or use their per-component sheets.";

describe("stylesheet guidance", () => {
  it("first per-component sentence names the extra sheets", () => {
    const first = perComponentCssSection.blocks[0];
    expect(first?.kind === "prose" && first.text.startsWith(PER_COMPONENT_FIRST_SENTENCE)).toBe(
      true,
    );
  });

  it("charts section shows the stylesheet imports", () => {
    expect(chartsSection.blocks).toContainEqual({
      kind: "code",
      language: "css",
      filename: "app/globals.css",
      code: '@import "@jplimack/styles/styles.css";\n@import "@jplimack/styles/charts.css";',
    });
    expect(
      chartsSection.blocks.some(
        (block) => block.kind === "prose" && block.text.includes("charts.unlayered.css"),
      ),
    ).toBe(true);
  });

  it("per-component section names the marketing sheet", () => {
    expect(perComponentCssSection.blocks.at(-1)).toEqual({
      kind: "prose",
      text: MARKETING_SENTENCE,
    });
  });
});
