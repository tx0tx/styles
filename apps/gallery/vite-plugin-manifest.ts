import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "@jplimack/styles";
import type { Plugin } from "vite";
import { toManifestIndex } from "./src/manifest-index.ts";

const VIRTUAL_ID = "virtual:jp-manifest";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const INDEX_ID = "virtual:jp-manifest-index";
const RESOLVED_INDEX_ID = `\0${INDEX_ID}`;
const REGENERATE_DEBOUNCE_MS = 150;
/** Component and recipe files whose changes alter the manifest or the generated entry points. */
const SOURCE_PATTERN =
  /\/(components\/[^/]+\/[^/]+\.(meta\.ts|examples\.tsx|tsx|css)|recipes\/[^/]+\.(recipe\.tsx|meta\.ts))$/;

/**
 * Serves the component manifest as `virtual:jp-manifest` and regenerates it
 * while the dev server runs, so a new or edited component folder shows up in
 * the gallery without a restart.
 */
export function manifestPlugin(repoRoot: string): Plugin {
  const manifestFile = join(repoRoot, "packages/styles/manifest.generated.json");
  const componentsDir = join(repoRoot, "packages/styles/src/components");
  const recipesDir = join(repoRoot, "packages/styles/src/recipes");
  const generators = ["tools/entries.ts", "tools/manifest.ts"].map((tool) => join(repoRoot, tool));

  function runGenerator(tool: string): Promise<void> {
    return new Promise((resolve, reject) => {
      execFile(process.execPath, [tool], { cwd: repoRoot }, (error, _stdout, stderr) => {
        if (error) reject(new Error(stderr || error.message));
        else resolve();
      });
    });
  }

  return {
    name: "jp-manifest",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      if (id === INDEX_ID) return RESOLVED_INDEX_ID;
      return undefined;
    },
    load(id) {
      if (id === RESOLVED_INDEX_ID) {
        this.addWatchFile(manifestFile);
        const manifest = JSON.parse(readFileSync(manifestFile, "utf8")) as Manifest;
        return `export default ${JSON.stringify(toManifestIndex(manifest))};`;
      }
      if (id !== RESOLVED_ID) return undefined;
      this.addWatchFile(manifestFile);
      return `export default ${readFileSync(manifestFile, "utf8")};`;
    },
    configureServer(server) {
      if (!existsSync(join(repoRoot, "tools/manifest.ts"))) return;
      let timer: NodeJS.Timeout | undefined;
      let running = false;
      let changedWhileRunning = false;
      // The generators write the same files, so runs never overlap: a change
      // that lands mid-run queues exactly one more.
      const run = async () => {
        if (running) {
          changedWhileRunning = true;
          return;
        }
        running = true;
        try {
          for (const tool of generators) await runGenerator(tool);
          for (const id of [RESOLVED_ID, RESOLVED_INDEX_ID]) {
            const module = server.moduleGraph.getModuleById(id);
            if (module) server.moduleGraph.invalidateModule(module);
          }
          server.ws.send({ type: "full-reload" });
        } catch (error) {
          server.config.logger.error(`manifest: ${(error as Error).message}`);
        } finally {
          running = false;
          if (changedWhileRunning) {
            changedWhileRunning = false;
            void run();
          }
        }
      };
      const regenerate = (file: string) => {
        if (
          !(file.startsWith(componentsDir) || file.startsWith(recipesDir)) ||
          !SOURCE_PATTERN.test(file)
        )
          return;
        clearTimeout(timer);
        timer = setTimeout(run, REGENERATE_DEBOUNCE_MS);
      };
      server.watcher.add(componentsDir);
      server.watcher.add(recipesDir);
      server.watcher.on("add", regenerate);
      server.watcher.on("change", regenerate);
      server.watcher.on("unlink", regenerate);
    },
  };
}
