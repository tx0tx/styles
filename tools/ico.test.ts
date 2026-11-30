import { describe, expect, it } from "vitest";
import { ico } from "./ico.ts";

const fake = (length: number) => Buffer.alloc(length, length);

describe("ico", () => {
  it("packs PNGs into an icon directory", () => {
    const buffer = ico([
      { size: 16, png: fake(20) },
      { size: 32, png: fake(30) },
      { size: 256, png: fake(40) },
    ]);
    expect(buffer.length).toBe(144);
    expect(buffer.readUInt16LE(0)).toBe(0);
    expect(buffer.readUInt16LE(2)).toBe(1);
    expect(buffer.readUInt16LE(4)).toBe(3);
    for (const i of [0, 1, 2]) {
      const e = 6 + 16 * i;
      expect(buffer[e]).toBe([16, 32, 0][i]);
      expect(buffer[e + 1]).toBe([16, 32, 0][i]);
      expect(buffer[e + 2]).toBe(0);
      expect(buffer[e + 3]).toBe(0);
      expect(buffer.readUInt16LE(e + 4)).toBe(1);
      expect(buffer.readUInt16LE(e + 6)).toBe(32);
      expect(buffer.readUInt32LE(e + 8)).toBe([20, 30, 40][i]);
      expect(buffer.readUInt32LE(e + 12)).toBe([54, 74, 104][i]);
    }
    expect(buffer.subarray(54).equals(Buffer.concat([fake(20), fake(30), fake(40)]))).toBe(true);
  });

  it("rejects impossible sizes", () => {
    const error = new RangeError("ico: sizes must be 1 to 256 and at least one image is needed");
    expect(() => ico([])).toThrow(error);
    expect(() => ico([{ size: 0, png: fake(1) }])).toThrow(error);
    expect(() => ico([{ size: 257, png: fake(1) }])).toThrow(error);
  });
});
