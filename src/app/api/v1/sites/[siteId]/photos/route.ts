import { requireAuth } from "@/lib/auth/guard";
import {
  errorProblem,
  notFoundProblem,
  validationProblem,
} from "@/lib/http/problem";
import { readBody } from "@/lib/http/read-body";
import { PHOTO_MAX_BYTES } from "@/lib/image";
import { preparePhoto } from "@/lib/photo";
import { getSiteById } from "@/lib/repositories/sites";
import { saveFile } from "@/lib/storage";
import { siteParamsSchema } from "@/lib/validation/site";

// Zapisuje sam plik. Blok dostaje jego adres przy zapisie w edytorze.
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/v1/sites/[siteId]/photos">,
) {
  try {
    const actor = await requireAuth();
    if (actor instanceof Response) return actor;

    const parsedParams = siteParamsSchema.safeParse(await params);
    if (!parsedParams.success) return validationProblem(parsedParams.error);
    const { siteId } = parsedParams.data;

    if (!(await getSiteById(actor, siteId))) {
      return notFoundProblem("Site", siteId);
    }

    const photo = await preparePhoto(await readBody(request, PHOTO_MAX_BYTES));
    const url = `/media/${await saveFile(photo, "webp")}`;

    return Response.json({ url }, { status: 201, headers: { Location: url } });
  } catch (error) {
    return errorProblem(error, "Failed to save the photo");
  }
}
