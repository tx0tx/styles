const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const WIDTH_OFFSET = 16;
const HEIGHT_OFFSET = 20;
const HEADER_BYTES = 24;

/** Reads a PNG's dimensions from its IHDR chunk. */
export function pngSize(png: Uint8Array): { width: number; height: number } {
  if (png.length < HEADER_BYTES || PNG_SIGNATURE.some((byte, index) => png[index] !== byte))
    throw new Error("not a PNG");
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return { width: view.getUint32(WIDTH_OFFSET), height: view.getUint32(HEIGHT_OFFSET) };
}
