import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { createTheme } from "@jplimack/styles/create-theme";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { run } from "./cli.ts";
import { buildTheme, themeBuildCommand } from "./theme-build.ts";

function collect() {
  const stdout: string[] = [];
  const stderr: string[] = [];
  return {
    stdout,
    stderr,
    io: {
      stdout: (line: string) => {
        stdout.push(line);
      },
      stderr: (line: string) => {
        stderr.push(line);
      },
    },
  };
}

const fixture = (name: string) => join(import.meta.dirname, "fixtures", name);
const USAGE_LINE =
  "Usage: jp-styles theme build <theme.ts> [--out <file>] [--allow-contrast-issues]";

let tmp: string;
beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "jp-theme-"));
});
afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
});

describe("theme build", () => {
  it("writes the stylesheet for an options module and a theme module", async () => {
    const out = join(tmp, "nested", "theme.css");
    const result = await buildTheme(fixture("theme-options.ts"), { out });
    const expected = createTheme({ name: "acme", hues: { accent: { hue: 30 } } }).css;
    expect(readFileSync(out, "utf8")).toBe(expected);
    expect(result).toEqual({ outFile: out, className: "jp-theme-acme", contrastIssues: [] });
    const out2 = join(tmp, "object.css");
    await buildTheme(fixture("theme-object.ts"), { out: out2 });
    expect(readFileSync(out2, "utf8")).toBe(readFileSync(out, "utf8"));
  });

  it("writes beside the input by default", async () => {
    const copy = join(tmp, "theme-options.ts");
    copyFileSync(fixture("theme-options.ts"), copy);
    const { io, stdout } = collect();
    expect(await run(["theme", "build", copy], io, "0.2.0")).toBe(0);
    expect(existsSync(join(tmp, "theme-options.css"))).toBe(true);
    expect(stdout).toEqual([
      `wrote ${relative(process.cwd(), join(tmp, "theme-options.css"))} (jp-theme-acme)`,
    ]);
  });

  it("refuses a theme that fails contrast unless allowed", async () => {
    const expected = createTheme({
      name: "low",
      tokens: { "color-fg": "#eeeeee" },
    }).contrastIssues.map(
      (issue) =>
        `contrast: ${issue.scheme} ${issue.foreground} on ${issue.background} is ${issue.ratio.toFixed(2)}:1, needs ${issue.required}:1`,
    );
    expect(expected.length).toBeGreaterThan(0);
    const out = join(tmp, "low.css");
    const file = fixture("theme-low-contrast.ts");
    const first = collect();
    expect(await run(["theme", "build", file, "--out", out], first.io, "0.2.0")).toBe(1);
    expect(existsSync(out)).toBe(false);
    expect(first.stderr).toEqual(expected);
    const second = collect();
    expect(
      await run(
        ["theme", "build", file, "--out", out, "--allow-contrast-issues"],
        second.io,
        "0.2.0",
      ),
    ).toBe(0);
    expect(existsSync(out)).toBe(true);
    expect(second.stderr).toEqual(expected);
  });

  it("explains unusable input", async () => {
    const empty = fixture("theme-empty.ts");
    const missing = join(tmp, "missing.ts");
    const a = collect();
    expect(await run(["theme", "build", empty], a.io, "0.2.0")).toBe(1);
    expect(a.stderr).toEqual([
      `jp-styles: ${empty} exports no theme: export default createTheme(options) or the options object`,
    ]);
    const b = collect();
    expect(await run(["theme", "build", missing], b.io, "0.2.0")).toBe(1);
    expect(b.stderr).toEqual([`jp-styles: cannot read ${missing}`]);
    const self = fixture("theme-options.ts");
    const before = readFileSync(self, "utf8");
    const d = collect();
    expect(await run(["theme", "build", self, "--out", self], d.io, "0.2.0")).toBe(1);
    expect(d.stderr).toEqual([
      `jp-styles: --out ${self} is the theme module itself; choose another file`,
    ]);
    expect(readFileSync(self, "utf8")).toBe(before);
    const file = fixture("theme-options.ts");
    for (const args of [[], [file, file], [file, "--frobnicate"]]) {
      const c = collect();
      expect(await run(["theme", "build", ...args], c.io, "0.2.0")).toBe(2);
      expect(c.stderr[0]).toBe(USAGE_LINE);
    }
  });

  it("lists theme build in the help", async () => {
    const { io, stdout } = collect();
    expect(await themeBuildCommand.run(["--help"], io)).toBe(0);
    expect(stdout[0]).toBe(USAGE_LINE);
  });
});
