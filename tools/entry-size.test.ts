import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { entryGraph } from "./entry-size.ts";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "entry-size-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function write(name: string, source: string): void {
  writeFileSync(join(dir, name), source);
}

describe("entryGraph", () => {
  it("follows relative imports once each through a cycle and leaves packages out", () => {
    write(
      "entry.js",
      'import { a } from "./a.js";\nimport { useState } from "react";\nexport { a, useState };\n',
    );
    write("a.js", 'import "./b.js";\nexport const a = 1;\n');
    write("b.js", 'import "./a.js";\n');

    const graph = entryGraph(join(dir, "entry.js"));

    expect(graph.files).toEqual([
      resolve(dir, "a.js"),
      resolve(dir, "b.js"),
      resolve(dir, "entry.js"),
    ]);
    expect(graph.external).toEqual(["react"]);
    expect(graph.gzipBytes).toBe(
      gzipSync(Buffer.concat(graph.files.map((f) => readFileSync(f)))).length,
    );
  });

  it("counts re-exports and ignores import-like text in strings", () => {
    write(
      "entry.js",
      'export * from "./c.js";\nexport { x } from "./d.js";\nexport const note = \'from "./not-imported.js"\';\n',
    );
    write("c.js", "export const c = 1;\n");
    write("d.js", "export const x = 1;\n");
    write("not-imported.js", "export {};\n");

    const graph = entryGraph(join(dir, "entry.js"));
    expect(graph.files).toEqual([
      resolve(dir, "c.js"),
      resolve(dir, "d.js"),
      resolve(dir, "entry.js"),
    ]);

    // Positive control: a real import of the same file is listed.
    appendFileSync(join(dir, "entry.js"), 'import "./not-imported.js";\n');
    expect(entryGraph(join(dir, "entry.js")).files).toContain(resolve(dir, "not-imported.js"));
  });

  it("names the importer and the specifier when a relative import is missing", () => {
    write("entry.js", 'import "./b.js";\n');
    write("b.js", 'import "./gone.js";\n');

    expect(() => entryGraph(join(dir, "entry.js"))).toThrow(
      /b\.js imports \.\/gone\.js, which does not exist/,
    );
  });
});
