import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ROOT } from "./lib.ts";
import { builtPackagePaths, sourcePackagePaths, typecheckSnippets } from "./snippet-typecheck.ts";

const TSC_TEST_TIMEOUT_MS = 60_000;

const ok = {
  id: "ok",
  code: 'import { Button } from "@jplimack/styles"; export function A() { return <Button variant="outline">Go</Button>; }',
};
const bad = {
  id: "bad",
  code: 'import { Button } from "@jplimack/styles"; export function A() { return <Button variant="primary">Go</Button>; }',
};
const icon = {
  id: "icon",
  code: 'import { PlusIcon } from "lucide-react"; export function I() { return <PlusIcon size="1em" aria-hidden />; }',
};
const missing = {
  id: "missing",
  code: 'import { NotAThing } from "@jplimack/styles"; export const value = NotAThing;',
};

let tmp: string;
let workDir: string;

beforeEach(() => {
  const cache = join(ROOT, "node_modules/.cache");
  mkdirSync(cache, { recursive: true });
  tmp = mkdtempSync(join(cache, "snippets-"));
  workDir = join(tmp, "work");
});

afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
});

describe("typecheckSnippets", () => {
  it(
    "reports a bad prop value against the snippet that has it",
    () => {
      const result = typecheckSnippets([ok, bad], sourcePackagePaths(), workDir);
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe("bad");
      expect(result[0]?.message).toContain('"primary"');
      expect(readdirSync(workDir).sort()).toEqual(["bad.tsx", "ok.tsx", "tsconfig.json"]);
      expect(typecheckSnippets([ok, icon], sourcePackagePaths(), join(tmp, "clean"))).toEqual([]);
    },
    TSC_TEST_TIMEOUT_MS,
  );

  it(
    "reports an import the package does not export",
    () => {
      const result = typecheckSnippets([missing], sourcePackagePaths(), workDir);
      expect(result.some((d) => d.id === "missing" && d.message.includes("NotAThing"))).toBe(true);
    },
    TSC_TEST_TIMEOUT_MS,
  );

  it(
    "ignores .tsx files an earlier run left in the work directory",
    () => {
      mkdirSync(workDir, { recursive: true });
      writeFileSync(join(workDir, "stale.tsx"), 'export const stale: number = "no";');
      expect(typecheckSnippets([ok], sourcePackagePaths(), workDir)).toEqual([]);
      expect(typecheckSnippets([bad], sourcePackagePaths(), workDir).map((d) => d.id)).toEqual([
        "bad",
      ]);
    },
    TSC_TEST_TIMEOUT_MS,
  );

  it("skips tsc for no snippets and rejects duplicate or unsafe ids", () => {
    expect(typecheckSnippets([], sourcePackagePaths(), workDir)).toEqual([]);
    expect(existsSync(workDir)).toBe(false);
    expect(() =>
      typecheckSnippets(
        [
          { id: "a", code: "" },
          { id: "a", code: "" },
        ],
        sourcePackagePaths(),
        workDir,
      ),
    ).toThrow();
    expect(existsSync(workDir)).toBe(false);
    expect(() =>
      typecheckSnippets([{ id: "../x", code: "" }], sourcePackagePaths(), workDir),
    ).toThrow();
    expect(existsSync(workDir)).toBe(false);
  });
});

describe("builtPackagePaths", () => {
  it("asks for a build when the built declarations are missing", () => {
    expect(() => builtPackagePaths(join(tmp, "no-such-root"))).toThrow(
      "packages/styles/dist is missing: run make build",
    );
  });
});
