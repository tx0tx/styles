#!/usr/bin/env node
import { createRequire } from "node:module";
import { run } from "./cli.ts";

const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

process.exitCode = await run(
  process.argv.slice(2),
  {
    stdout: (line) => process.stdout.write(`${line}\n`),
    stderr: (line) => process.stderr.write(`${line}\n`),
  },
  version,
);
