import { deleteBlock, patchBlock } from "@/lib/repositories/blocks";
import {
  errorProblem,
  notFoundProblem,
  validationProblem,
} from "@/lib/http/problem";
import { blockParamsSchema, updateBlockSchema } from "@/lib/validation/block";
import { requireAuth } from "@/lib/auth/guard";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; blockId: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = blockParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { id, blockId } = parsedParams.data;

    const body = await request.json();
    const parsedBody = updateBlockSchema.safeParse(body);

    if (!parsedBody.success) return validationProblem(parsedBody.error);

    const updatedBlock = await patchBlock(actor, id, blockId, parsedBody.data);

    if (!updatedBlock) return notFoundProblem("Block", blockId);

    return Response.json(updatedBlock);
  } catch (error) {
    return errorProblem(error, "Failed to update block");
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; blockId: string }> },
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = blockParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { id, blockId } = parsedParams.data;

    const deletedBlock = await deleteBlock(actor, id, blockId);

    if (!deletedBlock) return notFoundProblem("Block", blockId);

    return new Response(null, { status: 204 });
  } catch (error) {
    return errorProblem(error, "Failed to delete block");
  }
}
