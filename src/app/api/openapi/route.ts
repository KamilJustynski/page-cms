import { openApiDocument } from "@/lib/openapi/document";
import { requireAuth } from "@/lib/auth/guard";

export async function GET() {
  const actor = await requireAuth();
  if (actor instanceof Response) return actor;
  return Response.json(openApiDocument);
}
