import { readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import ts from "typescript-api";

export interface EntryGraph {
  files: string[];
  external: string[];
  gzipBytes: number;
}

/**
 * Walks the relative imports of a published entry. gzipBytes is the gzip of the files concatenated in
 * `files` order because that is what a reader downloads; gzipping each file alone would overcount the shared dictionary.
 */
export function entryGraph(entryFile: string): EntryGraph {
  const visited = new Set<string>();
  const external = new Set<string>();
  const pending = [resolve(entryFile)];
  for (let file = pending.pop(); file !== undefined; file = pending.pop()) {
    if (visited.has(file)) continue;
    visited.add(file);
    const source = readFileSync(file, "utf8");
    for (const { fileName: specifier } of ts.preProcessFile(source, true, true).importedFiles) {
      if (!specifier.startsWith(".")) {
        external.add(specifier);
        continue;
      }
      const target = resolve(dirname(file), specifier);
      // Check-then-read is safe here: the dist does not change during a run.
      if (statSync(target, { throwIfNoEntry: false }) === undefined)
        throw new Error(`${file} imports ${specifier}, which does not exist`);
      pending.push(target);
    }
  }
  const files = [...visited].sort();
  const gzipBytes = gzipSync(Buffer.concat(files.map((f) => readFileSync(f)))).length;
  return { files, external: [...external].sort(), gzipBytes };
}
