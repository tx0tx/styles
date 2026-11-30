/**
 * Proves agent-verify accepts a good page and rejects each kind of bad one.
 */
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fail, ROOT } from "./lib.ts";

const CHECKS: ReadonlyArray<{ fixture: string; status: number; contains: string }> = [
  {
    fixture: "valid",
    status: 0,
    contains:
      "agent-verify: tools/agent-check/fixtures/valid.page.tsx: ok (Card, CardHeader, CardTitle, CardContent, Button)",
  },
  {
    fixture: "invalid-prop",
    status: 1,
    contains: '`variant="primary"` is not valid. Use one of: "solid"',
  },
  {
    fixture: "invalid-import",
    status: 1,
    contains: 'import "@jplimack/styles/dist/index.js" is not a public entry point',
  },
  {
    fixture: "invalid-type",
    status: 1,
    contains: "tsc:4: Type 'string' is not assignable to type 'number'.",
  },
  { fixture: "no-components", status: 1, contains: "  no library components found" },
];

for (const row of CHECKS) {
  const result = spawnSync(
    process.execPath,
    [join(ROOT, "tools/agent-verify.ts"), `tools/agent-check/fixtures/${row.fixture}.page.tsx`],
    { cwd: ROOT, encoding: "utf8" },
  );
  const output = result.stdout + result.stderr;
  if (result.status !== row.status || !output.includes(row.contains)) {
    fail(
      `${row.fixture}.page.tsx: expected exit ${row.status} and output containing ${JSON.stringify(row.contains)}, got exit ${result.status}:\n${output}`,
    );
  }
  console.log(`ok ${row.fixture}.page.tsx`);
}
