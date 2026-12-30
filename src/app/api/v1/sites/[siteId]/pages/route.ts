import { requireAuth } from "@/lib/auth/guard";
import {
  errorProblem,
  notFoundProblem,
  validationProblem,
} from "@/lib/http/problem";
import { createPage, listPages, reorderPages } from "@/lib/repositories/pages";
import { createPageSchema, reorderPagesSchema } from "@/lib/validation/page";
import { siteParamsSchema } from "@/lib/validation/site";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ siteId: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = siteParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { siteId } = parsedParams.data;

    const pages = await listPages(actor, siteId);
    if (!pages) return notFoundProblem("Site", siteId);

    return Response.json(pages);
  } catch (error) {
    return errorProblem(error, "Failed to list pages");
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ siteId: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = siteParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { siteId } = parsedParams.data;

    const parsedBody = createPageSchema.safeParse(await request.json());
    if (!parsedBody.success) return validationProblem(parsedBody.error);

    const newPage = await createPage(actor, siteId, parsedBody.data);
    if (!newPage) return notFoundProblem("Site", siteId);

    return Response.json(newPage, {
      headers: {
        Location: `/api/v1/pages/${newPage.id}`,
      },
      status: 201,
    });
  } catch (error) {
    return errorProblem(error, "Failed to create page");
  }
}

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

    const parsedBody = reorderPagesSchema.safeParse(await request.json());
    if (!parsedBody.success) return validationProblem(parsedBody.error);

    const pages = await reorderPages(actor, siteId, parsedBody.data.pageIds);
    if (!pages) return notFoundProblem("Site", siteId);

    return Response.json(pages);
  } catch (error) {
    return errorProblem(error, "Failed to reorder pages");
  }
}
