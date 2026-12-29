import { requireAuth } from "@/lib/auth/guard";
import { errorProblem, validationProblem } from "@/lib/http/problem";
import { createSite } from "@/lib/repositories/sites";
import { createSiteSchema } from "@/lib/validation/site";

export async function POST(request: Request) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedBody = createSiteSchema.safeParse(await request.json());
    if (!parsedBody.success) return validationProblem(parsedBody.error);

    const site = await createSite(actor, parsedBody.data);

    return Response.json(site, { status: 201 });
  } catch (error) {
    return errorProblem(error, "Failed to create site");
  }
}
