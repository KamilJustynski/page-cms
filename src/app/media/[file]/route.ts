import { imageTypes, type ImageExtension } from "@/lib/image";
import { getFile } from "@/lib/storage";

// Wgrane pliki są publiczne: logo widzi każdy odwiedzający witrynę.
export async function GET(
  request: Request,
  { params }: RouteContext<"/media/[file]">,
) {
  const { file } = await params;
  const data = await getFile(file);
  if (!data) return new Response(null, { status: 404 });

  const extension = file.split(".").pop() as ImageExtension;

  return new Response(data, {
    headers: {
      "Content-Type": imageTypes[extension] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      // Nowe logo dostaje nową nazwę, więc plik pod tym adresem się nie zmienia.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
