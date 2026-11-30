import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { brandPlugin } from "../vite-plugin-brand.ts";

type Hooks = { resolveId(id: string): string | undefined; load(id: string): string | undefined };

const repo = join(import.meta.dirname, "../../..");
const fixture = join(repo, "apps/gallery/test-fixtures/acme-brand.tsx");

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("brandPlugin", () => {
  it("serves the brand module as virtual:jp-brand", () => {
    const hooks = brandPlugin({
      module: "/abs/acme-brand.tsx",
      exportName: "default",
    }) as unknown as Hooks;
    expect(hooks.resolveId("virtual:jp-brand")).toBe("\0virtual:jp-brand");
    expect(hooks.resolveId("other")).toBeUndefined();
    expect(hooks.load("\0virtual:jp-brand")).toBe(
      'export { default as default } from "/abs/acme-brand.tsx";',
    );
    const named = brandPlugin({
      module: "/abs/acme-brand.tsx",
      exportName: "jplimack",
    }) as unknown as Hooks;
    expect(named.load("\0virtual:jp-brand")).toBe(
      'export { jplimack as default } from "/abs/acme-brand.tsx";',
    );
  });

  it.each(["not valid", "1x"])("rejects the export name %j", (name) => {
    expect(() => brandPlugin({ module: "/abs/acme-brand.tsx", exportName: name })).toThrow(
      `brand export "${name}" is not an identifier`,
    );
  });

  it.each(["default", "jplimack"])("accepts the export name %j", (name) => {
    expect(() => brandPlugin({ module: "/abs/acme-brand.tsx", exportName: name })).not.toThrow();
  });

  it.each([
    ["unset", "", 'export { default as default } from "<default>";'],
    ["the fixture", fixture, 'export { default as default } from "<fixture>";'],
  ])("reads JP_GALLERY_BRAND when %s", async (_case, value, expected) => {
    vi.stubEnv("JP_GALLERY_BRAND", value);
    vi.resetModules();
    const { default: config } = await import("../vite.config.ts");
    const plugin = (
      config.plugins as unknown as Array<{ name?: string } | Array<{ name?: string }>>
    )
      .flat()
      .find((entry) => entry?.name === "jp-brand") as unknown as Hooks | undefined;
    const defaultModule = join(repo, "apps/gallery/src/default-brand.ts");
    expect(plugin?.load("\0virtual:jp-brand")).toBe(
      expected.replace("<default>", defaultModule).replace("<fixture>", fixture),
    );
    expect(config.server?.fs?.allow).toContain(
      value === "" ? join(repo, "apps/gallery/src") : join(repo, "apps/gallery/test-fixtures"),
    );
  });
});
