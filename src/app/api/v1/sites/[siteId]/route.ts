import { requireAuth } from "@/lib/auth/guard";
import {
  errorProblem,
  notFoundProblem,
  validationProblem,
} from "@/lib/http/problem";
import { updateSite } from "@/lib/repositories/sites";
import { updateSiteSchema, siteParamsSchema } from "@/lib/validation/site";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ siteId: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = siteParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { siteId } = parsedParams.data;

    const parsedBody = updateSiteSchema.safeParse(await request.json());
    if (!parsedBody.success) return validationProblem(parsedBody.error);

    const site = await updateSite(actor, siteId, parsedBody.data);
    if (!site) return notFoundProblem("Site", siteId);

    return Response.json(site);
  } catch (error) {
    return errorProblem(error, "Failed to update site");
  }
}
