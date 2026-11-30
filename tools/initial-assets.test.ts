import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { checkGallery, initialAssets } from "./initial-assets.ts";

const gz = (text: string) => gzipSync(Buffer.from(text)).length;

const HTML = [
  '<script type="module" crossorigin src="./assets/index-a.js"></script>',
  '<link rel="modulepreload" crossorigin href="./assets/x.js">',
  '<link rel="modulepreload" crossorigin href="./assets/x.js">',
  '<link rel="modulepreload" crossorigin href="./assets/y.js">',
  '<link rel="stylesheet" href="https://fonts.example/a.css">',
  '<link rel="stylesheet" crossorigin href="./assets/index-b.css">',
].join("\n");

const ASSETS = new Map([
  ["assets/index-a.js", "a".repeat(5000)],
  ["assets/x.js", "x".repeat(4000)],
  ["assets/y.js", "y".repeat(3000)],
  ["assets/index-b.css", "b".repeat(2000)],
]);
const js = gz("a".repeat(5000)) + gz("x".repeat(4000)) + gz("y".repeat(3000));
const css = gz("b".repeat(2000));

describe("initialAssets", () => {
  it("lists the entry script, preloaded chunks and stylesheets in order", () => {
    expect(initialAssets(HTML)).toEqual({
      scripts: ["assets/index-a.js", "assets/x.js", "assets/y.js"],
      stylesheets: ["assets/index-b.css"],
    });
  });
});

describe("checkGallery", () => {
  it("reports initial JavaScript over budget", () => {
    const report = checkGallery(HTML, ASSETS, {
      initialJs: js - 1,
      initialCss: css,
      lazyChunks: [],
      forbiddenInInitial: [],
    });
    expect(report.problems).toEqual([
      `initial JavaScript is ${js} bytes gzipped, over its ${js - 1}-byte budget`,
    ]);
  });

  it("passes when both totals are within budget", () => {
    const report = checkGallery(HTML, ASSETS, {
      initialJs: js,
      initialCss: css,
      lazyChunks: [],
      forbiddenInInitial: [],
    });
    expect(report.problems).toEqual([]);
  });

  it("reports initial CSS over budget", () => {
    const report = checkGallery(HTML, ASSETS, {
      initialJs: js,
      initialCss: css - 1,
      lazyChunks: [],
      forbiddenInInitial: [],
    });
    expect(report.problems).toEqual([
      `initial CSS is ${css} bytes gzipped, over its ${css - 1}-byte budget`,
    ]);
  });

  it("reports a build with no entry script", () => {
    const report = checkGallery('<link rel="stylesheet" href="./assets/index-b.css">', ASSETS, {
      initialJs: js,
      initialCss: css,
      lazyChunks: [],
      forbiddenInInitial: [],
    });
    expect(report.problems).toContain("no initial script found in index.html");
  });

  it("reports an initial asset that was not built", () => {
    const assets = new Map(ASSETS);
    assets.delete("assets/x.js");
    const report = checkGallery(HTML, assets, {
      initialJs: js,
      initialCss: css,
      lazyChunks: [],
      forbiddenInInitial: [],
    });
    expect(report.problems).toContain("index.html references assets/x.js but it was not built");
  });
});

describe("checkGallery on-demand rules", () => {
  const ENTRY = '<script type="module" crossorigin src="./assets/index-a.js"></script>';
  const PRELOAD = '<link rel="modulepreload" crossorigin href="./assets/component-page-Ab1_x.js">';
  const LAZY = {
    initialJs: Number.MAX_SAFE_INTEGER,
    initialCss: Number.MAX_SAFE_INTEGER,
    lazyChunks: ["component-page"],
    forbiddenInInitial: [],
  };
  const MARKER = {
    initialJs: Number.MAX_SAFE_INTEGER,
    initialCss: Number.MAX_SAFE_INTEGER,
    lazyChunks: [],
    forbiddenInInitial: ["partDocs"],
  };
  const WITH_CHUNK = new Map([
    ["assets/index-a.js", "entry"],
    ["assets/component-page-Ab1_x.js", "page"],
  ]);

  it("reports a lazy chunk that loads on first paint", () => {
    const report = checkGallery(`${ENTRY}\n${PRELOAD}`, WITH_CHUNK, LAZY);
    expect(report.problems).toEqual([
      "component-page loads on first paint but must load on demand",
    ]);
  });

  it("accepts a lazy chunk that loads on demand", () => {
    const report = checkGallery(ENTRY, WITH_CHUNK, LAZY);
    expect(report.problems).toEqual([]);
  });

  it("reports a lazy chunk that was not emitted", () => {
    const report = checkGallery(ENTRY, new Map([["assets/index-a.js", "entry"]]), LAZY);
    expect(report.problems).toEqual(["lazy chunk component-page was not emitted"]);
  });

  it("reports a forbidden marker in an initial script", () => {
    const report = checkGallery(ENTRY, new Map([["assets/index-a.js", "x.partDocs"]]), MARKER);
    expect(report.problems).toEqual(['initial JavaScript contains "partDocs"']);
  });

  it("ignores a forbidden marker in a lazy chunk", () => {
    const assets = new Map([
      ["assets/index-a.js", "entry"],
      ["assets/page-b.js", "x.partDocs"],
    ]);
    const report = checkGallery(ENTRY, assets, MARKER);
    expect(report.problems).toEqual([]);
  });
});
