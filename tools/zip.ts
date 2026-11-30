import { crc32, deflateRawSync } from "node:zlib";

export interface ZipEntry {
  name: string;
  data: string | Uint8Array;
}

const LOCAL_HEADER_SIGNATURE = 0x04034b50;
const CENTRAL_HEADER_SIGNATURE = 0x02014b50;
const END_SIGNATURE = 0x06054b50;
const VERSION = 20;
const UTF8_FLAG = 0x0800;
const DEFLATE = 8;
const DOS_TIME = 0;
const DOS_DATE = (0 << 9) | (1 << 5) | 1; // 1980-01-01

const LOCAL_HEADER_LENGTH = 30;
const CENTRAL_HEADER_LENGTH = 46;
const END_RECORD_LENGTH = 22;

/** Path segments that make a name empty, absolute or escape the archive root. */
const UNSAFE_SEGMENTS = new Set(["", ".", ".."]);
const DRIVE_LETTER = /^[A-Za-z]:/;

function assertValidNames(entries: readonly ZipEntry[]): void {
  const seen = new Set<string>();
  for (const { name } of entries) {
    const unsafe =
      name.split("/").some((segment) => UNSAFE_SEGMENTS.has(segment)) ||
      name.includes("\\") ||
      name.includes("\0") ||
      DRIVE_LETTER.test(name);
    if (unsafe || seen.has(name)) throw new Error(`zip: invalid or duplicate entry name: ${name}`);
    seen.add(name);
  }
}

function localHeader(
  crc: number,
  compressedSize: number,
  size: number,
  nameLength: number,
): Buffer {
  const header = Buffer.alloc(LOCAL_HEADER_LENGTH);
  header.writeUInt32LE(LOCAL_HEADER_SIGNATURE, 0);
  header.writeUInt16LE(VERSION, 4);
  header.writeUInt16LE(UTF8_FLAG, 6);
  header.writeUInt16LE(DEFLATE, 8);
  header.writeUInt16LE(DOS_TIME, 10);
  header.writeUInt16LE(DOS_DATE, 12);
  header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(compressedSize, 18);
  header.writeUInt32LE(size, 22);
  header.writeUInt16LE(nameLength, 26);
  return header;
}

function centralHeader(
  crc: number,
  compressedSize: number,
  size: number,
  nameLength: number,
  localOffset: number,
): Buffer {
  const header = Buffer.alloc(CENTRAL_HEADER_LENGTH);
  header.writeUInt32LE(CENTRAL_HEADER_SIGNATURE, 0);
  header.writeUInt16LE(VERSION, 4);
  header.writeUInt16LE(VERSION, 6);
  header.writeUInt16LE(UTF8_FLAG, 8);
  header.writeUInt16LE(DEFLATE, 10);
  header.writeUInt16LE(DOS_TIME, 12);
  header.writeUInt16LE(DOS_DATE, 14);
  header.writeUInt32LE(crc, 16);
  header.writeUInt32LE(compressedSize, 20);
  header.writeUInt32LE(size, 24);
  header.writeUInt16LE(nameLength, 28);
  header.writeUInt32LE(localOffset, 42);
  return header;
}

function endRecord(count: number, centralSize: number, centralOffset: number): Buffer {
  const record = Buffer.alloc(END_RECORD_LENGTH);
  record.writeUInt32LE(END_SIGNATURE, 0);
  record.writeUInt16LE(count, 8);
  record.writeUInt16LE(count, 10);
  record.writeUInt32LE(centralSize, 12);
  record.writeUInt32LE(centralOffset, 16);
  return record;
}

/** Packs entries into a deflate-compressed zip archive. The output is deterministic: fixed timestamps, no extra fields. */
export function zip(entries: readonly ZipEntry[]): Buffer {
  assertValidNames(entries);
  const parts: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const bytes =
      typeof entry.data === "string" ? Buffer.from(entry.data, "utf8") : Buffer.from(entry.data);
    const compressed = deflateRawSync(bytes);
    const crc = crc32(bytes);
    parts.push(localHeader(crc, compressed.length, bytes.length, name.length), name, compressed);
    centrals.push(centralHeader(crc, compressed.length, bytes.length, name.length, offset), name);
    offset += LOCAL_HEADER_LENGTH + name.length + compressed.length;
  }
  const centralSize = centrals.reduce((total, part) => total + part.length, 0);
  return Buffer.concat([...parts, ...centrals, endRecord(entries.length, centralSize, offset)]);
}
