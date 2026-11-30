import { join } from "node:path";
import type { ViteDevServer } from "vite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GalleryInputError, runGallery, startGallery } from "./gallery.ts";

const FIXTURES = join(import.meta.dirname, "fixtures");
const GALLERY_ROOT = join(import.meta.dirname, "../../../apps/gallery");
const START_TIMEOUT_MS = 60_000;
const ENV_NAMES = ["JP_GALLERY_BRAND", "JP_GALLERY_BRAND_EXPORT", "JP_GALLERY_THEME"] as const;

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

let saved: Record<string, string | undefined>;
let servers: ViteDevServer[];

beforeEach(() => {
  saved = Object.fromEntries(ENV_NAMES.map((name) => [name, process.env[name]]));
  servers = [];
});

afterEach(async () => {
  for (const server of servers) await server.close();
  for (const name of ENV_NAMES) {
    const value = saved[name];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

describe("startGallery", () => {
  it(
    "serves the gallery with the given brand and theme",
    async () => {
      const { server, url, brandName } = await startGallery({
        galleryRoot: GALLERY_ROOT,
        brand: join(FIXTURES, "acme-brand.tsx"),
        theme: join(FIXTURES, "acme-theme.css"),
        port: 0,
      });
      servers.push(server);
      expect(brandName).toBe("Acme");
      const theme = (await server.ssrLoadModule("virtual:jp-theme")) as { className?: string };
      expect(theme.className).toBe("jp-theme-acme");
      const response = await fetch(url);
      expect(response.status).toBe(200);
      expect((await response.text()).includes('<div id="root">')).toBe(true);
    },
    START_TIMEOUT_MS,
  );

  it(
    "falls back to the library brand and no theme",
    async () => {
      const { server, brandName } = await startGallery({ galleryRoot: GALLERY_ROOT, port: 0 });
      servers.push(server);
      expect(brandName).toBe("JPlimack");
      const theme = (await server.ssrLoadModule("virtual:jp-theme")) as { className?: string };
      expect(theme.className).toBeUndefined();
    },
    START_TIMEOUT_MS,
  );

  it("refuses missing or unusable files before starting", async () => {
    process.env.JP_GALLERY_BRAND = "saved-brand";
    const noClass = join(FIXTURES, "theme-empty.ts");
    const cases: [Parameters<typeof startGallery>[0], string][] = [
      [{ galleryRoot: GALLERY_ROOT, brand: "missing.tsx" }, "cannot read missing.tsx"],
      [{ galleryRoot: GALLERY_ROOT, theme: "missing.css" }, "cannot read missing.css"],
      [
        { galleryRoot: GALLERY_ROOT, theme: noClass },
        `${noClass} has no .jp-theme-<name> class: build it with jp-styles theme build`,
      ],
    ];
    for (const [options, message] of cases) {
      const error = await startGallery(options).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(GalleryInputError);
      expect((error as Error).message).toBe(message);
      expect(process.env.JP_GALLERY_BRAND).toBe("saved-brand");
    }
    const { io, stderr } = collect();
    const code = await runGallery(["--brand", "missing.tsx"], io, new AbortController().signal);
    expect(code).toBe(2);
    expect(stderr[0]).toBe("jp-styles: cannot read missing.tsx");
  });
});

describe("runGallery", () => {
  it(
    "prints the URL and stops when aborted",
    async () => {
      const { io, stdout } = collect();
      let markReady: () => void = () => {};
      const ready = new Promise<void>((resolve) => {
        markReady = resolve;
      });
      const controller = new AbortController();
      const stdoutIo = {
        ...io,
        stdout: (line: string) => {
          io.stdout(line);
          if (line === "Press Ctrl+C to stop.") markReady();
        },
      };
      const running = runGallery(
        ["--brand", join(FIXTURES, "acme-brand.tsx"), "--port", "0"],
        stdoutIo,
        controller.signal,
        GALLERY_ROOT,
      );
      await ready;
      const url = /at (\S+)$/.exec(stdout[0] ?? "")?.[1] ?? "";
      expect(stdout).toEqual([`Gallery for Acme at ${url}`, "Press Ctrl+C to stop."]);
      controller.abort();
      expect(await running).toBe(0);
      await expect(fetch(url)).rejects.toThrow();

      for (const value of ["abc", "70000"]) {
        const bad = collect();
        expect(await runGallery(["--port", value], bad.io, new AbortController().signal)).toBe(2);
        expect(bad.stderr[0]).toMatch(/^Usage: jp-styles gallery/);
      }
    },
    START_TIMEOUT_MS,
  );

  it("prints usage for --help", async () => {
    const { io, stdout } = collect();
    expect(await runGallery(["--help"], io, new AbortController().signal)).toBe(0);
    expect(stdout[0]).toMatch(/^Usage: jp-styles gallery/);
  });
});
