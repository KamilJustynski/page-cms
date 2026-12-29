import type { Actor } from "@/lib/auth/access";
import { getActor } from "@/lib/auth/session";
import { problemResponse } from "@/lib/http/problem";

export async function requireAuth(): Promise<Actor | Response> {
  return (
    (await getActor()) ??
    problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Authentication required",
      code: "UNAUTHORIZED",
    })
  );
}
