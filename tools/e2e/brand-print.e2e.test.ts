import { join } from "node:path";
import { type Browser, chromium, type Page } from "@playwright/test";
import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ROOT } from "../lib.ts";

let server: ViteDevServer;
let browser: Browser;
let base: string;

async function openPrintView(): Promise<Page> {
  const context = await browser.newContext();
  await context.addInitScript(() => localStorage.setItem("jp-theme", "dark"));
  const page = await context.newPage();
  await page.goto(`${base}#/brand/print`);
  await page.locator("[data-ready]").waitFor();
  return page;
}

async function backgrounds(page: Page): Promise<[body: string, probe: string]> {
  return page.evaluate(() => {
    const probe = document.getElementById("probe");
    if (!probe) throw new Error("no probe");
    return [
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(probe).backgroundColor,
    ];
  });
}

beforeAll(async () => {
  server = await createServer({
    configFile: join(ROOT, "apps/gallery/vite.config.ts"),
    root: join(ROOT, "apps/gallery"),
    logLevel: "error",
    server: { host: "127.0.0.1", port: 0, strictPort: false },
  });
  await server.listen();
  const url = server.resolvedUrls?.local[0];
  if (!url) throw new Error("gallery dev server has no URL");
  base = url;
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

describe("brand book print view", () => {
  it("hides gallery chrome and prints light", async () => {
    const page = await openPrintView();
    await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.id = "probe";
      probe.dataset.theme = "light";
      probe.style.background = "var(--jp-color-bg)";
      document.body.append(probe);
    });
    const sidebarDisplay = () =>
      page.evaluate(() => {
        const sidebar = document.querySelector(".g-sidebar");
        if (!sidebar) throw new Error("no .g-sidebar");
        return getComputedStyle(sidebar).display;
      });
    expect(await sidebarDisplay()).not.toBe("none");
    const [screenBody, screenProbe] = await backgrounds(page);
    expect(screenBody).not.toBe(screenProbe);

    await page.emulateMedia({ media: "print" });
    expect(
      await page.evaluate(() =>
        [".g-sidebar", ".g-topbar", ".g-print-hide"].map((selector) => {
          const element = document.querySelector(selector);
          if (!element) throw new Error(`no ${selector}`);
          return getComputedStyle(element).display;
        }),
      ),
    ).toEqual(["none", "none", "none"]);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
      "light",
    );
    const [printBody, printProbe] = await backgrounds(page);
    expect(printBody).toBe(printProbe);
  });

  it("starts each brand page on a new sheet", async () => {
    const page = await openPrintView();
    await page.emulateMedia({ media: "print" });
    const breaks = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll("section.g-print-page"),
        (section) => getComputedStyle(section).breakBefore,
      ),
    );
    expect(breaks.length).toBeGreaterThan(1);
    expect(breaks).toEqual(breaks.map((_, index) => (index === 0 ? "auto" : "page")));
    expect((await page.pdf({ format: "A4" })).subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });
});
