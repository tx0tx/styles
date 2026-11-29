import { join } from "node:path";
import { defineConfig } from "vitest/config";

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
    ],
  },
});
