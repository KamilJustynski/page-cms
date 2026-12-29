import { requireAuth } from "@/lib/auth/guard";
import { UnsupportedFileError } from "@/lib/errors";
import {
  errorProblem,
  notFoundProblem,
  validationProblem,
} from "@/lib/http/problem";
import { readBody } from "@/lib/http/read-body";
import { detectImage, IMAGE_MAX_BYTES } from "@/lib/image";
import { getSiteById, setSiteLogo } from "@/lib/repositories/sites";
import { deleteFile, saveFile } from "@/lib/storage";
import { siteParamsSchema } from "@/lib/validation/site";

type Context = RouteContext<"/api/v1/sites/[siteId]/logo">;

export async function PUT(request: Request, { params }: Context) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = siteParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { siteId } = parsedParams.data;

    // Najpierw dostęp, żeby nie zapisywać pliku komuś bez uprawnień.
    if (!(await getSiteById(actor, siteId))) {
      return notFoundProblem("Site", siteId);
    }

    const data = await readBody(request, IMAGE_MAX_BYTES);
    const extension = detectImage(data);
    if (!extension) throw new UnsupportedFileError();

    const logo = await saveFile(data, extension);
    const site = await setSiteLogo(actor, siteId, logo).catch(async (error) => {
      await deleteFile(logo).catch(console.error);
      throw error;
    });
    if (!site) {
      await deleteFile(logo).catch(console.error);
      return notFoundProblem("Site", siteId);
    }

    return Response.json(site);
  } catch (error) {
    return errorProblem(error, "Failed to save the logo");
  }
}

export async function DELETE(request: Request, { params }: Context) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = siteParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { siteId } = parsedParams.data;

    const site = await setSiteLogo(actor, siteId, null);
    if (!site) return notFoundProblem("Site", siteId);

    return Response.json(site);
  } catch (error) {
    return errorProblem(error, "Failed to delete the logo");
  }
}
