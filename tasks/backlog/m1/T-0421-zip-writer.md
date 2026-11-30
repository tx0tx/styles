---
id: T-0421
title: Write zip archives from build tools with node:zlib alone
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: [T-0006]
awaits: []
lanes: []
touches: [tools/zip.ts, tools/zip.test.ts]
reuses: [T-0006]
profile: ""
relates_to: []
derived_from: "E-006 (Complete brand book and assets): the brand-asset plan item 'an asset zip', with no new dependency (Node 24's zlib has deflateRawSync and crc32)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0006]
---

## Outcome
A build tool can pack a list of named files into a standard, reproducible zip archive without any npm dependency.

## Out of scope
- Choosing which brand files go in the archive: T-0425.
- Reading or extracting zips; zip64 (archives over 4 GB or 65,535 entries); directories as entries.

## Acceptance criteria
- AC1. Given entries `[{ name: "a.txt", data: "hello" }, { name: "dir/b.svg", data: "<svg/>" }, { name: "é.txt", data: new Uint8Array([1, 2, 3]) }]`, when `zip(entries)` is written to a temp file, then `unzip -p <file> a.txt` prints `hello`, `unzip -p <file> dir/b.svg` prints `<svg/>`, `unzip -t <file>` exits 0, and the central-directory flags of every entry have bit 11 (`0x0800`, UTF-8 names) set.
- AC2. Given the same entries zipped twice, when the two buffers are compared, then they are byte-identical (fixed 1980-01-01 00:00 timestamp, no extra fields).
- AC3. Given two entries with the same name, or a name that is empty, absolute (`/x`), contains a `..` segment (`a/../b`) or a backslash (`a\b`), when `zip` is called, then it throws `Error("zip: invalid or duplicate entry name: <name>")`. Positive control: AC1's names do not throw.
- AC4. Given zero entries, when `zip([])` runs, then it returns a 22-byte buffer (the end-of-central-directory record only) whose first four bytes read `0x06054b50` little-endian. (`unzip -t` warns that an empty archive is empty, so it is not used here.)

## Cases not decided here
- Entry data larger than 4 GB or more than 65,535 entries (zip64): not supported, no caller needs it (Out of scope).
- Names differing only in case (`A.txt`, `a.txt`): allowed, as the format allows them; no caller produces them.

## Tests to write first
- AC1 — "packs files that unzip reads back" — `tools/zip.test.ts` (vitest project `tools`) — asserts `execFileSync("unzip", ["-p", file, "a.txt"], { encoding: "utf8" })` equals `"hello"`, the same for `dir/b.svg` equals `"<svg/>"`, `execFileSync("unzip", ["-t", file])` does not throw, and, walking the three central headers from `let offset = buffer.readUInt32LE(buffer.length - 6)` (the end record's directory offset) with `offset += 46 + buffer.readUInt16LE(offset + 28)`, each has `buffer.readUInt32LE(offset)` equal to `0x02014b50` and `buffer.readUInt16LE(offset + 8) & 0x0800` equal to `0x0800` — fails before: `./zip.ts` does not exist.
- AC2 — "produces the same bytes every time" — same file — asserts `zip(entries).equals(zip(entries))` is `true` — fails before: `./zip.ts` does not exist.
- AC3 — "rejects duplicate and unsafe names" — same file — `it.each(["", "/x", "a/../b", "a\\b"])` asserts `() => zip([{ name, data: "x" }])` throws `` `zip: invalid or duplicate entry name: ${name}` ``, and `zip([{ name: "a", data: "1" }, { name: "a", data: "2" }])` throws `"zip: invalid or duplicate entry name: a"`; positive control: `zip(entries)` with AC1's entries does not throw — fails before: `./zip.ts` does not exist.
- AC4 — "writes an empty archive" — same file — asserts `zip([]).length` is `22` and `zip([]).readUInt32LE(0)` is `0x06054b50` — fails before: `./zip.ts` does not exist.

## Provides
- `tools/zip.ts`: `export interface ZipEntry { name: string; data: string | Uint8Array }` and `export function zip(entries: readonly ZipEntry[]): Buffer` — deflate-compressed, deterministic (AC2), rejects duplicate or unsafe names (AC3).

## Relies on
- T-0006 — the vitest project `tools` (`{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }`, top level only so `tools/e2e/` stays out of `make test`). T-0006 (done) added it; this task reuses the project and does not edit `vitest.config.ts` (Build notes 2).

Uses `deflateRawSync` and `crc32` from `node:zlib` (Node ≥ 22.2; the repo requires ≥ 24).

## Contract
None: build tooling only.

## Measurement
- Benchmark: None: archives of a few hundred kB.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline strings and bytes; `unzip` from the OS (present on macOS and on the Ubuntu CI image).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `tools/lib.ts` for style and T-0006's `tools/entry-size.ts` with `tools/entry-size.test.ts` for a `tools/*.ts` module with its test; this is the first pure `tools/*.ts` binary-format writer, which T-0427's `tools/ico.ts` copies. The Build notes 3 layout was prototyped on 2026-11-29 (tsc 7.0.2 with `tsconfig.base.json`, pinned Node 26.13.1): `unzip -p` reads both text entries back, `unzip -t` reports no errors, every central header has bit 11 set, two runs are byte-identical, and `zip([])` is 22 bytes starting `0x06054b50`.

## Build notes
1. Read `tools/lib.ts` (style of tools), `vitest.config.ts`.
2. `vitest.config.ts`: do not edit it. It already has the `tools` project `{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }` (added by T-0006, done).
3. `tools/zip.ts` — write the PKWARE format by hand, little-endian, with named constants:
   - `LOCAL_HEADER_SIGNATURE = 0x04034b50`, `CENTRAL_HEADER_SIGNATURE = 0x02014b50`, `END_SIGNATURE = 0x06054b50`, `VERSION = 20`, `UTF8_FLAG = 0x0800`, `DEFLATE = 8`, `DOS_TIME = 0`, `DOS_DATE = (0 << 9) | (1 << 5) | 1` (1980-01-01).
   - For each entry: `bytes = typeof data === "string" ? Buffer.from(data, "utf8") : Buffer.from(data)`; `compressed = deflateRawSync(bytes)`; `crc = crc32(bytes)`; name bytes UTF-8.
   - Local header (30 bytes + name): signature, version, flags (UTF8_FLAG), method (DEFLATE), time, date, crc, compressed size, uncompressed size, name length, extra length 0; then name, then compressed data.
   - Central header (46 bytes + name): signature, version made by (VERSION), version needed (VERSION), flags, method, time, date, crc, sizes, name length, extra 0, comment 0, disk 0, internal attrs 0, external attrs 0, local header offset; then name.
   - End record (22 bytes): signature, disk 0, disk with CD 0, entries on disk, total entries, CD size, CD offset, comment length 0.
   - Validation first (AC3), before any bytes are built: keep a `Set<string>` of names; reject when `name === ""`, `name.startsWith("/")`, `name.includes("\\")`, `name.split("/").includes("..")`, or the set already has it.
   - Zero entries (AC4): the loop writes nothing and only the 22-byte end record remains.
   - Byte offsets (write with `Buffer.alloc(n)` and `writeUInt16LE`/`writeUInt32LE`): local header: signature 0 (u32), version 4, flags 6, method 8, time 10, date 12, crc 14 (u32), compressed size 18 (u32), uncompressed size 22 (u32), name length 26, extra length 28. Central header: signature 0 (u32), version made by 4, version needed 6, flags 8, method 10, time 12, date 14, crc 16 (u32), compressed size 20 (u32), uncompressed size 24 (u32), name length 28, extra 30, comment 32, disk 34, internal attrs 36, external attrs 38 (u32), local header offset 42 (u32). End record: signature 0 (u32), disk 4, disk with CD 6, entries on disk 8, total entries 10, CD size 12 (u32), CD offset 16 (u32), comment length 20. Unlisted widths are u16. A local header offset is the running total of `30 + name bytes + compressed bytes` of the entries before it.
4. `tools/zip.test.ts`: `import { execFileSync } from "node:child_process";`, `import { mkdtempSync, rmSync, writeFileSync } from "node:fs";`, `import { tmpdir } from "node:os";`, `import { join } from "node:path";`, `import { afterEach, describe, expect, it } from "vitest";`, `import { zip, type ZipEntry } from "./zip.ts";`. Write archives with `mkdtempSync(join(tmpdir(), "zip-"))` and `writeFileSync`; read back with `execFileSync("unzip", ["-p", file, "a.txt"], { encoding: "utf8" })`. Clean up with `rmSync(dir, { recursive: true })` in `afterEach`. Declare AC1's entries once at the top of the file as `const entries: ZipEntry[] = [{ name: "a.txt", data: "hello" }, { name: "dir/b.svg", data: "<svg/>" }, { name: "é.txt", data: new Uint8Array([1, 2, 3]) }];` so the `ZipEntry` import is used (Biome rejects an unused import).
5. Gates: `make typecheck` (tools/tsconfig.json covers `tools/`), `make test` (now runs the `tools` project), `make lint` (unsandboxed).

## Evidence
- Built by a Haiku builder from this specification, merged after an independent Opus review of the wave-2 diff, commit 0562cc9, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2226 passed. `make test-react18`: 2226 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: stdio and http, 10 tools. `make generate-check`: pass.
