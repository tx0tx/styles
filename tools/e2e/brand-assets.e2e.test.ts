import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type Browser, chromium } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type AssetRecord, buildBrandAssets } from "../brand-assets-build.ts";
import { exportTemplatePalette } from "../brand-palette.ts";
import { pngSize } from "../png.ts";

const zipPath = () => join(dir, "jplimack-brand-assets.zip");
const LOGO_FILES = ["primary", "mark", "wordmark"].flatMap((variant) =>
  ["light", "dark"].map((scheme) => `logos/jplimack-${variant}-${scheme}.svg`),
);

const APP_ICON_FILES: readonly string[] = [
  "icon.svg",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
];

let browser: Browser;
let dir: string;
let records: AssetRecord[];

async function readPixels(
  png: Buffer,
  x: number,
  y: number,
  width: number,
  height: number,
): Promise<number[]> {
  const page = await browser.newPage();
  try {
    return await page.evaluate(
      async ({ dataUrl, x, y, width, height }) => {
        const image = new Image();
        image.src = dataUrl;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("no 2d context");
        context.drawImage(image, 0, 0);
        return Array.from(context.getImageData(x, y, width, height).data);
      },
      { dataUrl: `data:image/png;base64,${png.toString("base64")}`, x, y, width, height },
    );
  } finally {
    await page.close();
  }
}

describe("buildBrandAssets", () => {
  beforeAll(async () => {
    browser = await chromium.launch();
    dir = mkdtempSync(join(tmpdir(), "jp-brand-assets-"));
    writeFileSync(join(dir, "stale.txt"), "old");
    records = await buildBrandAssets(dir);
  });
  afterAll(async () => {
    await browser.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it("writes every app icon at its size", () => {
    const icons = records.filter((record) => APP_ICON_FILES.includes(record.file));
    expect(icons.map((record) => record.file)).toEqual(APP_ICON_FILES);
    for (const record of icons) expect(record.bytes).toBe(statSync(join(dir, record.file)).size);
    const sizes = [
      "apple-touch-icon.png",
      "icon-192.png",
      "icon-512.png",
      "icon-maskable-512.png",
    ].map((file) => pngSize(readFileSync(join(dir, file))));
    expect(sizes).toEqual([
      { width: 180, height: 180 },
      { width: 192, height: 192 },
      { width: 512, height: 512 },
      { width: 512, height: 512 },
    ]);
  });

  it("fills touch and maskable icons, leaves others transparent", async () => {
    const hex = exportTemplatePalette("light").paper;
    const paper = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
    for (const file of ["apple-touch-icon.png", "icon-maskable-512.png"]) {
      const [r = -1, g = -1, b = -1, a = -1] = await readPixels(
        readFileSync(join(dir, file)),
        0,
        0,
        1,
        1,
      );
      for (const [index, channel] of [r, g, b].entries())
        expect(
          Math.abs(channel - (paper[index] ?? 0)),
          `${file} channel ${index}`,
        ).toBeLessThanOrEqual(1);
      expect(a).toBe(255);
    }
    const [, , , alpha] = await readPixels(readFileSync(join(dir, "icon-192.png")), 0, 0, 1, 1);
    expect(alpha).toBe(0);
  });

  it("empties the output directory first", () => {
    expect(existsSync(join(dir, "stale.txt"))).toBe(false);
    for (const file of APP_ICON_FILES) expect(existsSync(join(dir, file))).toBe(true);
  });

  it("writes a three-size favicon.ico", () => {
    expect(records[records.findIndex((record) => record.file === "icon.svg") + 1]).toEqual({
      file: "favicon.ico",
      label: "Favicon",
      format: "ICO",
      bytes: statSync(join(dir, "favicon.ico")).size,
    });
    const icon = readFileSync(join(dir, "favicon.ico"));
    expect(icon.readUInt16LE(4)).toBe(3);
    expect([icon[6], icon[22], icon[38]]).toEqual([16, 32, 48]);
    for (const e of [6, 22, 38])
      expect(icon.readUInt32LE(icon.readUInt32LE(e + 12))).toBe(0x474e5089);
  });

  const isInk = (rgba: number[], i: number) =>
    (rgba[i] ?? 255) < 100 && (rgba[i + 1] ?? 255) < 100 && (rgba[i + 2] ?? 255) < 100;
  const hasInk = (rgba: number[]) => rgba.some((_, i) => i % 4 === 0 && isInk(rgba, i));

  it("writes a 1200 × 630 social card", () => {
    expect(records.at(-1)).toEqual({
      file: "social-card.png",
      label: "Social card",
      format: "PNG",
      width: 1200,
      height: 630,
      bytes: statSync(join(dir, "social-card.png")).size,
    });
    expect(pngSize(readFileSync(join(dir, "social-card.png")))).toEqual({
      width: 1200,
      height: 630,
    });
  });

  it("draws the headline on paper", async () => {
    const card = readFileSync(join(dir, "social-card.png"));
    const hex = exportTemplatePalette("light").paper;
    const paper = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
    const [r = -1, g = -1, b = -1, a = -1] = await readPixels(card, 10, 10, 1, 1);
    for (const [index, channel] of [r, g, b].entries())
      expect(Math.abs(channel - (paper[index] ?? 0))).toBeLessThanOrEqual(1);
    expect(a).toBe(255);
    expect(hasInk(await readPixels(card, 80, 280, 1040, 140))).toBe(true);
  });

  it("leaves the space under the headline empty", async () => {
    const card = readFileSync(join(dir, "social-card.png"));
    expect(hasInk(await readPixels(card, 80, 450, 1040, 90))).toBe(false);
  });

  it("zips every generated file with the logos and a readme", () => {
    expect(
      execFileSync("unzip", ["-Z1", zipPath()], { encoding: "utf8" }).trim().split("\n").sort(),
    ).toEqual(
      [
        ...records.filter((record) => record.format !== "ZIP").map((record) => record.file),
        ...LOGO_FILES,
        "README.txt",
      ].sort(),
    );
  });

  it("indexes the files with the zip first", () => {
    expect(JSON.parse(readFileSync(join(dir, "index.json"), "utf8"))).toEqual({
      brand: "JPlimack",
      files: records,
    });
    expect(records[0]).toEqual({
      file: "jplimack-brand-assets.zip",
      label: "Every brand file",
      format: "ZIP",
      bytes: statSync(zipPath()).size,
    });
  });

  it("the readme names the brand, its source and every file", () => {
    const lines = execFileSync("unzip", ["-p", zipPath(), "README.txt"], {
      encoding: "utf8",
    }).split("\n");
    expect(lines.slice(0, 4)).toEqual([
      "JPlimack brand assets",
      "",
      "Generated from packages/styles/src/brand/ by make brand-assets.",
      "",
    ]);
    for (const record of records.filter((item) => item.format !== "ZIP"))
      expect(lines).toContain(`${record.file}: ${record.label}`);
    expect(lines).toContain("logos/jplimack-mark-dark.svg: Mark, for dark backgrounds");
  });
});
