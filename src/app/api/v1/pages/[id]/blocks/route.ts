import {
  createBlock,
  listBlocks,
  reorderBlocks,
} from "@/lib/repositories/blocks";
import { pageParamsSchema } from "@/lib/validation/page";
import {
  validationProblem,
  notFoundProblem,
  errorProblem,
} from "@/lib/http/problem";
import { getPageById } from "@/lib/repositories/pages";
import { requireAuth } from "@/lib/auth/guard";
import { createBlockSchema, reorderBlocksSchema } from "@/lib/validation/block";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = pageParamsSchema.safeParse(await params);

    if (!parsedParams.success) return validationProblem(parsedParams.error);

    const { id } = parsedParams.data;
    const page = await getPageById(actor, id);

    if (!page) return notFoundProblem("Page", id);

    const blocks = await listBlocks(actor, id);

    return Response.json(blocks);
  } catch (error) {
    return errorProblem(error, "Failed to list blocks");
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = pageParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { id } = parsedParams.data;

    const body = await request.json();
    const parsedBody = createBlockSchema.safeParse(body);

    if (!parsedBody.success) return validationProblem(parsedBody.error);

    const block = await createBlock(actor, id, parsedBody.data);

    if (!block) return notFoundProblem("Page", id);

    return Response.json(block, {
      headers: {
        Location: `/api/v1/pages/${id}/blocks/${block.id}`,
      },
      status: 201,
    });
  } catch (error) {
    return errorProblem(error, "Failed to create block");
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = pageParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { id } = parsedParams.data;

    const body = await request.json();
    const parsedBody = reorderBlocksSchema.safeParse(body);

    if (!parsedBody.success) return validationProblem(parsedBody.error);

    const blocks = await reorderBlocks(actor, id, parsedBody.data.blockIds);

    if (!blocks) return notFoundProblem("Page", id);

    return Response.json(blocks);
  } catch (error) {
    return errorProblem(error, "Failed to reorder blocks");
  }
}
