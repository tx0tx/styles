import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

export interface RasterJob {
  svg: string;
  width: number;
  height: number;
}

export async function rasterise(
  jobs: readonly RasterJob[],
  fontCssFile: string,
): Promise<Buffer[]> {
  const browser = await chromium.launch();
  const dir = mkdtempSync(join(tmpdir(), "jp-raster-"));
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    const pngs: Buffer[] = [];
    for (const [i, job] of jobs.entries()) {
      await page.setViewportSize({ width: job.width, height: job.height });
      const file = join(dir, `${i}.html`);
      writeFileSync(
        file,
        `<!doctype html><html><head><link rel="stylesheet" href="${pathToFileURL(fontCssFile).href}"><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${job.svg}</body></html>`,
      );
      await page.goto(pathToFileURL(file).href);
      await page.evaluate(() =>
        Promise.all([...document.fonts].map((face) => face.load())).then(() => undefined),
      );
      pngs.push(
        await page.locator("svg").first().screenshot({ omitBackground: true, type: "png" }),
      );
    }
    return pngs;
  } finally {
    await browser.close();
    rmSync(dir, { recursive: true, force: true });
  }
}
