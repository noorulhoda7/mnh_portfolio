const signature = [137, 80, 78, 71, 13, 10, 26, 10];
const maxBytes = 800_000;
const pngTypes = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS"]);

function pngCrc(bytes: Uint8Array) {
  let value = 0xffffffff;
  for (const byte of bytes) {
    value ^= byte;
    for (let bit = 0; bit < 8; bit++)
      value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  }
  return (value ^ 0xffffffff) >>> 0;
}

export async function inspectMedia(file: File) {
  if (!file.size || file.size > maxBytes)
    throw new Error("File exceeds the upload limit");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const decoder = new TextDecoder();
  if (
    file.type === "application/pdf" &&
    /^%PDF-\d\.\d/.test(decoder.decode(bytes.subarray(0, 8))) &&
    /%%EOF\s*$/.test(
      decoder.decode(bytes.subarray(Math.max(0, bytes.length - 1024))),
    )
  ) {
    return {
      data: bytes,
      mimeType: "application/pdf",
      width: null,
      height: null,
    };
  }
  if (
    file.type !== "image/png" ||
    !signature.every((byte, index) => bytes[index] === byte)
  ) {
    throw new Error("Use a valid PNG or PDF");
  }
  const data = new Uint8Array(bytes.length);
  data.set(signature);
  let output = 8;
  let width = 0;
  let height = 0;
  let pixels = false;
  const view = new DataView(bytes.buffer);
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const size = view.getUint32(offset);
    const end = offset + size + 12;
    if (end > bytes.length) throw new Error("Invalid PNG chunk");
    const name = decoder.decode(bytes.subarray(offset + 4, offset + 8));
    if (
      !/^[A-Za-z]{4}$/.test(name) ||
      pngCrc(bytes.subarray(offset + 4, end - 4)) !== view.getUint32(end - 4)
    ) {
      throw new Error("Invalid PNG checksum");
    }
    if (offset === 8) {
      if (name !== "IHDR" || size !== 13) throw new Error("Missing PNG header");
      width = view.getUint32(offset + 8);
      height = view.getUint32(offset + 12);
      if (
        !width ||
        !height ||
        width > 4096 ||
        height > 4096 ||
        width * height > 8_000_000
      ) {
        throw new Error("PNG dimensions are outside the media limits");
      }
    } else if (name === "IHDR") throw new Error("Duplicate PNG header");
    if (name === "IDAT" && size) pixels = true;
    if (pngTypes.has(name)) {
      data.set(bytes.subarray(offset, end), output);
      output += end - offset;
    } else if (name[0] === name[0].toUpperCase())
      throw new Error("Unsupported PNG critical chunk");
    if (name === "IEND") {
      if (!pixels || size || end !== bytes.length)
        throw new Error("Incomplete PNG");
      return {
        data: data.slice(0, output),
        mimeType: "image/png",
        width,
        height,
      };
    }
    offset = end;
  }
  throw new Error("Incomplete PNG");
}
