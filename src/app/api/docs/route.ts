import { ApiReference } from "@scalar/nextjs-api-reference";
import { getActor } from "@/lib/auth/session";

const reference = ApiReference({
  url: "/api/openapi",
  title: "Page CMS API",
});

export async function GET(request: Request) {
  if (!(await getActor())) {
    const signInUrl = new URL("/login", request.url);
    signInUrl.searchParams.set("callbackUrl", "/api/docs");
    return Response.redirect(signInUrl);
  }

  return reference();
}
