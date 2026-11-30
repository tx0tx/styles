const HEADER_BYTES = 6;
const ENTRY_BYTES = 16;
const ICO_TYPE = 1;
const MAX_SIZE = 256;
const PLANES = 1;
const BITS_PER_PIXEL = 32;

/** Packs PNG images into an ICO icon directory; each size is 1 to 256 pixels (256 is stored as 0). */
export function ico(images: ReadonlyArray<{ size: number; png: Uint8Array }>): Buffer {
  if (images.length === 0 || images.some(({ size }) => size < 1 || size > MAX_SIZE))
    throw new RangeError("ico: sizes must be 1 to 256 and at least one image is needed");
  const header = Buffer.alloc(HEADER_BYTES + ENTRY_BYTES * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(ICO_TYPE, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  for (const [i, { size, png }] of images.entries()) {
    const e = HEADER_BYTES + ENTRY_BYTES * i;
    const dimension = size === MAX_SIZE ? 0 : size;
    header.writeUInt8(dimension, e);
    header.writeUInt8(dimension, e + 1);
    header.writeUInt16LE(PLANES, e + 4);
    header.writeUInt16LE(BITS_PER_PIXEL, e + 6);
    header.writeUInt32LE(png.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += png.length;
  }
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}
