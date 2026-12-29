import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Jedyne miejsce, które wie, gdzie leżą wgrane pliki. Zmiana dysku na magazyn
// w chmurze wymaga podmiany tylko tych trzech funkcji.
const directory = path.resolve(
  /* turbopackIgnore: true */ process.env.UPLOADS_DIR || "uploads",
);

// Nazwy nadaje wyłącznie `saveFile`, więc żadna inna nie sięgnie poza katalog.
const FILE_NAME = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.[a-z]{3,4}$/;

// Bez tego komentarza Next dołącza do builda wszystkie pliki projektu.
function filePath(name: string) {
  return path.join(/* turbopackIgnore: true */ directory, name);
}

function isMissing(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

export async function saveFile(
  data: Uint8Array,
  extension: string,
): Promise<string> {
  const name = `${randomUUID()}.${extension}`;
  await mkdir(directory, { recursive: true });
  try {
    await writeFile(filePath(name), data);
  } catch (error) {
    // Przerwany zapis (np. pełny dysk) zostawiłby część pliku.
    await deleteFile(name).catch(console.error);
    throw error;
  }
  return name;
}

export async function getFile(
  name: string,
): Promise<Uint8Array<ArrayBuffer> | null> {
  if (!FILE_NAME.test(name)) return null;

  try {
    return new Uint8Array(await readFile(filePath(name)));
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

export async function deleteFile(name: string): Promise<void> {
  if (!FILE_NAME.test(name)) return;

  try {
    await unlink(filePath(name));
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
}
