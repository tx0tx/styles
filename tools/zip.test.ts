import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type ZipEntry, zip } from "./zip.ts";

const entries: ZipEntry[] = [
  { name: "a.txt", data: "hello" },
  { name: "dir/b.svg", data: "<svg/>" },
  { name: "é.txt", data: new Uint8Array([1, 2, 3]) },
];

const CENTRAL_HEADER_SIGNATURE = 0x02014b50;
const UTF8_FLAG = 0x0800;
const CENTRAL_HEADER_FIXED_LENGTH = 46;
const END_RECORD_CD_OFFSET_FROM_END = 6;
const CENTRAL_NAME_LENGTH_OFFSET = 28;
const CENTRAL_FLAGS_OFFSET = 8;
const EMPTY_ARCHIVE_LENGTH = 22;
const END_SIGNATURE = 0x06054b50;

const tempDirs: string[] = [];

function tempFile(name: string, content: Buffer): string {
  const dir = mkdtempSync(join(tmpdir(), "zip-"));
  tempDirs.push(dir);
  const file = join(dir, name);
  writeFileSync(file, content);
  return file;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true });
});

describe("zip", () => {
  it("packs files that unzip reads back", () => {
    const buffer = zip(entries);
    const file = tempFile("packed.zip", buffer);

    expect(execFileSync("unzip", ["-p", file, "a.txt"], { encoding: "utf8" })).toBe("hello");
    expect(execFileSync("unzip", ["-p", file, "dir/b.svg"], { encoding: "utf8" })).toBe("<svg/>");
    expect(() => execFileSync("unzip", ["-t", file])).not.toThrow();

    let offset = buffer.readUInt32LE(buffer.length - END_RECORD_CD_OFFSET_FROM_END);
    for (let i = 0; i < entries.length; i++) {
      expect(buffer.readUInt32LE(offset)).toBe(CENTRAL_HEADER_SIGNATURE);
      expect(buffer.readUInt16LE(offset + CENTRAL_FLAGS_OFFSET) & UTF8_FLAG).toBe(UTF8_FLAG);
      offset +=
        CENTRAL_HEADER_FIXED_LENGTH + buffer.readUInt16LE(offset + CENTRAL_NAME_LENGTH_OFFSET);
    }
  });

  it("produces the same bytes every time", () => {
    expect(zip(entries).equals(zip(entries))).toBe(true);
  });

  it.each(["", "/x", "a/../b", "a\\b", "a//b", "a/", "./a", "a/./b", "C:/x", "c:x", "a\0b"])(
    "rejects the unsafe entry name %j",
    (name) => {
      expect(() => zip([{ name, data: "x" }])).toThrow(
        `zip: invalid or duplicate entry name: ${name}`,
      );
    },
  );

  it("rejects two entries with the same name", () => {
    expect(() =>
      zip([
        { name: "a", data: "1" },
        { name: "a", data: "2" },
      ]),
    ).toThrow("zip: invalid or duplicate entry name: a");
  });

  it("accepts the valid names in the packing example", () => {
    expect(() => zip(entries)).not.toThrow();
  });

  it("accepts dot-prefixed segments and a colon after the first character", () => {
    expect(() =>
      zip([
        { name: ".hidden/a.txt", data: "x" },
        { name: "notes/v1.2:draft.txt", data: "x" },
      ]),
    ).not.toThrow();
  });

  it("writes an empty archive", () => {
    const buffer = zip([]);
    expect(buffer.length).toBe(EMPTY_ARCHIVE_LENGTH);
    expect(buffer.readUInt32LE(0)).toBe(END_SIGNATURE);
  });
});
