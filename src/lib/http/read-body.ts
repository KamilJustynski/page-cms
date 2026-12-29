import { FileTooLargeError } from "@/lib/errors";

// Czyta treść żądania i przerywa po przekroczeniu limitu, więc ogromny plik
// nie trafia w całości do pamięci.
export async function readBody(
  request: Request,
  maxBytes: number,
): Promise<Uint8Array> {
  const chunks: Uint8Array[] = [];
  let size = 0;

  if (request.body) {
    const reader = request.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new FileTooLargeError(maxBytes);
      }
      chunks.push(value);
    }
  }

  return new Uint8Array(Buffer.concat(chunks));
}
