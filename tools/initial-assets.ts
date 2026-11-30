/**
 * Finds the JavaScript and CSS a built gallery loads before its first render, and checks their
 * gzipped size against a budget.
 */
import { gzipSync } from "node:zlib";

export interface InitialAssets {
  scripts: string[];
  stylesheets: string[];
}

export interface GalleryRules {
  initialJs: number;
  initialCss: number;
  lazyChunks: string[];
  forbiddenInInitial: string[];
}

export interface GalleryReport {
  lines: string[];
  problems: string[];
}

const MODULE_SCRIPT = /<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/g;
const MODULE_PRELOAD = /<link\b[^>]*\brel="modulepreload"[^>]*\bhref="([^"]+)"/g;
const STYLESHEET = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g;
const REMOTE = /^https?:/;
const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function localUrls(html: string, patterns: readonly RegExp[]): string[] {
  const urls: string[] = [];
  for (const pattern of patterns) {
    for (const match of html.matchAll(pattern)) {
      const url = match[1] ?? "";
      if (url === "" || REMOTE.test(url)) continue;
      const path = url.replace(/^\.\//, "");
      if (!urls.includes(path)) urls.push(path);
    }
  }
  return urls;
}

/** The module scripts, then the preloaded chunks, then the stylesheets that `index.html` loads. */
export function initialAssets(html: string): InitialAssets {
  return {
    scripts: localUrls(html, [MODULE_SCRIPT, MODULE_PRELOAD]),
    stylesheets: localUrls(html, [STYLESHEET]),
  };
}

export function checkGallery(
  html: string,
  assets: ReadonlyMap<string, string>,
  rules: GalleryRules,
): GalleryReport {
  const { scripts, stylesheets } = initialAssets(html);
  const lines: string[] = [];
  const problems: string[] = [];
  if (scripts.length === 0) problems.push("no initial script found in index.html");
  const sizeOf = (path: string): number => {
    const text = assets.get(path);
    if (text === undefined) {
      problems.push(`index.html references ${path} but it was not built`);
      return 0;
    }
    return gzipSync(Buffer.from(text)).length;
  };
  const jsTotal = scripts.reduce((sum, path) => sum + sizeOf(path), 0);
  const cssTotal = stylesheets.reduce((sum, path) => sum + sizeOf(path), 0);
  for (const [label, total, budget] of [
    ["initial JavaScript", jsTotal, rules.initialJs],
    ["initial CSS", cssTotal, rules.initialCss],
  ] as const) {
    const status = total > budget ? "over" : "ok";
    lines.push(`${status.padEnd(4)} ${label}: ${total} / ${budget} bytes gzipped`);
    if (total > budget)
      problems.push(`${label} is ${total} bytes gzipped, over its ${budget}-byte budget`);
  }
  for (const prefix of rules.lazyChunks) {
    const chunk = new RegExp(`^assets/${escapeRegExp(prefix)}-[A-Za-z0-9_-]+\\.js$`);
    const keys = [...assets.keys()].filter((key) => chunk.test(key));
    if (keys.length === 0) problems.push(`lazy chunk ${prefix} was not emitted`);
    else if (keys.some((key) => scripts.includes(key)))
      problems.push(`${prefix} loads on first paint but must load on demand`);
  }
  for (const marker of rules.forbiddenInInitial) {
    if (scripts.some((path) => assets.get(path)?.includes(marker)))
      problems.push(`initial JavaScript contains "${marker}"`);
  }
  return { lines, problems };
}
