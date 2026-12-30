import sharp from "sharp";
import { UnsupportedFileError } from "@/lib/errors";
import { detectImage } from "@/lib/image";

// Tyle wystarcza na zdjęcie w tle dużego ekranu.
const MAX_SIZE = 2400;
// Mały plik może rozpakować się do ogromnego obrazu i zająć całą pamięć.
const MAX_PIXELS = 64_000_000;

// Zdjęcia idą po kolei: kilka dużych naraz mogłoby zabrać serwerowi pamięć.
let queue: Promise<unknown> = Promise.resolve();

// Zmniejsza zdjęcie i zapisuje je jako WebP. Przy okazji znikają dane z aparatu,
// w tym miejsce zrobienia zdjęcia.
export function preparePhoto(data: Uint8Array): Promise<Uint8Array> {
  const result = queue.then(() => convert(data));
  queue = result.catch(() => {});
  return result;
}

async function convert(data: Uint8Array): Promise<Uint8Array> {
  if (!detectImage(data)) throw new UnsupportedFileError();

  try {
    return await sharp(data, { limitInputPixels: MAX_PIXELS })
      // Telefon zapisuje obrót osobno, więc bez tego zdjęcie leżałoby na boku.
      .rotate()
      .resize(MAX_SIZE, MAX_SIZE, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch (error) {
    console.error(error);
    throw new UnsupportedFileError();
  }
}
