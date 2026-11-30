import { join } from "node:path";
import { defineConfig } from "vitest/config";

const E2E_TIMEOUT_MS = 60_000;

export default defineConfig({
  test: {
    restoreMocks: true,
    projects: [
      {
        test: {
          name: "styles",
          environment: "jsdom",
          include: ["packages/styles/src/**/*.test.{ts,tsx}"],
          setupFiles: ["./tools/test-setup.ts"],
        },
      },
      {
        // The docs examples import the public entry point, as a consumer would; the pages read the MCP data modules.
        resolve: {
          alias: [
            {
              find: /^@jplimack\/styles\/charts$/,
              replacement: join(
                import.meta.dirname,
                "packages/styles/src/charts/index.generated.ts",
              ),
            },
            {
              find: /^@jplimack\/styles\/charts\/financial$/,
              replacement: join(
                import.meta.dirname,
                "packages/styles/src/charts/financial/index.generated.ts",
              ),
            },
            {
              find: /^@jplimack\/styles$/,
              replacement: join(import.meta.dirname, "packages/styles/src/index.ts"),
            },
            {
              find: /^@jplimack\/styles\/themes$/,
              replacement: join(import.meta.dirname, "packages/styles/src/themes/index.ts"),
            },
            {
              find: /^@jplimack\/styles\/tokens$/,
              replacement: join(import.meta.dirname, "packages/styles/src/tokens/index.ts"),
            },
            {
              find: /^@jplimack\/styles\/tokens\.json$/,
              replacement: join(
                import.meta.dirname,
                "packages/styles/src/tokens/tokens.generated.json",
              ),
            },
            {
              find: /^@jplimack\/styles\/brand$/,
              replacement: join(import.meta.dirname, "packages/styles/src/brand/index.ts"),
            },
            { find: "@mcp-src", replacement: join(import.meta.dirname, "packages/mcp/src") },
            { find: "@styles-src", replacement: join(import.meta.dirname, "packages/styles/src") },
            {
              find: /^virtual:jp-manifest$/,
              replacement: join(import.meta.dirname, "packages/styles/manifest.generated.json"),
            },
            {
              // A superset of the index: the shell reads only the index's fields from it.
              find: /^virtual:jp-manifest-index$/,
              replacement: join(import.meta.dirname, "packages/styles/manifest.generated.json"),
            },
            {
              find: /^virtual:jp-brand$/,
              replacement: join(import.meta.dirname, "apps/gallery/src/default-brand.ts"),
            },
          ],
        },
        test: {
          name: "docs",
          environment: "jsdom",
          include: ["apps/gallery/src/**/*.test.{ts,tsx}"],
          setupFiles: ["./tools/test-setup.ts"],
        },
      },
      {
        // Test the server against library source, not a possibly stale build.
        resolve: {
          alias: {
            "@jplimack/styles/create-theme": join(
              import.meta.dirname,
              "packages/styles/src/theme/create-theme.ts",
            ),
          },
        },
        test: {
          name: "mcp",
          environment: "node",
          include: ["packages/mcp/src/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "tools",
          environment: "node",
          include: ["tools/*.test.ts"],
        },
      },
      {
        resolve: {
          alias: {
            "@jplimack/styles/create-theme": join(
              import.meta.dirname,
              "packages/styles/src/theme/create-theme.ts",
            ),
          },
        },
        test: {
          name: "cli",
          environment: "node",
          include: ["packages/cli/src/**/*.test.ts"],
        },
      },
      ...(process.env.JP_E2E === "1"
        ? [
            {
              test: {
                name: "e2e",
                environment: "node" as const,
                include: ["tools/e2e/**/*.e2e.test.ts"],
                testTimeout: E2E_TIMEOUT_MS,
                hookTimeout: E2E_TIMEOUT_MS,
              },
            },
          ]
        : []),
    ],
  },
});
