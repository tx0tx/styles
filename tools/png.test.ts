import { describe, expect, it } from "vitest";
import { pngSize } from "./png.ts";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("pngSize", () => {
  it("reads PNG dimensions and rejects other bytes", () => {
    expect(() => pngSize(Buffer.from("not a png"))).toThrow("not a PNG");
    expect(() => pngSize(PNG_SIGNATURE)).toThrow("not a PNG");
    const header = Buffer.concat([
      PNG_SIGNATURE,
      Buffer.from([0, 0, 0, 13]),
      Buffer.from("IHDR"),
      Buffer.from([0, 0, 0, 3, 0, 0, 0, 2]),
    ]);
    expect(pngSize(header)).toEqual({ width: 3, height: 2 });
  });
});
