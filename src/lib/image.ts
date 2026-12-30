export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
// Zdjęcia prosto z telefonu są większe niż logo.
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;

export const imageTypes = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
} as const;

export type ImageExtension = keyof typeof imageTypes;

// Rozpoznaje format po zawartości, bo nazwę i typ pliku podaje przeglądarka
// i można je dowolnie zmienić.
export function detectImage(data: Uint8Array): ImageExtension | null {
  const matches = (bytes: number[], offset = 0) =>
    bytes.every((byte, index) => data[offset + index] === byte);

  if (matches([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (matches([0xff, 0xd8, 0xff])) return "jpg";
  // "RIFF", cztery bajty rozmiaru, "WEBP"
  if (
    matches([0x52, 0x49, 0x46, 0x46]) &&
    matches([0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return "webp";
  }
  return null;
}
