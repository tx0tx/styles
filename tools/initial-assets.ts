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
}

export interface GalleryReport {
  lines: string[];
  problems: string[];
}

const MODULE_SCRIPT = /<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/g;
const MODULE_PRELOAD = /<link\b[^>]*\brel="modulepreload"[^>]*\bhref="([^"]+)"/g;
const STYLESHEET = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g;
const REMOTE = /^https?:/;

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
  return { lines, problems };
}
