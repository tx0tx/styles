import { type Browser, chromium } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const SIZE = 10;
/** PNG IHDR: width at byte 16, height at byte 20, big-endian. */
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;

describe("chromium", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await chromium.launch();
  });

  afterAll(async () => {
    await browser.close();
  });

  it("renders an SVG to a PNG of the same size", async () => {
    const page = await browser.newPage();
    await page.setContent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><rect width="${SIZE}" height="${SIZE}" fill="#ff0000"/></svg>`,
    );
    const png = await page.locator("svg").screenshot({ omitBackground: true });
    expect(png.readUInt32BE(PNG_WIDTH_OFFSET)).toBe(SIZE);
    expect(png.readUInt32BE(PNG_HEIGHT_OFFSET)).toBe(SIZE);
  });
});
