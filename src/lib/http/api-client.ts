import type * as z from "zod";
import { problemSchema, type ProblemSchema } from "@/lib/validation/page";

export type ApiResult<T> =
  | { ok: true; data: T }
  // `problem` jest puste, gdy odpowiedź nie dotarła albo nie jest z naszego API.
  | { ok: false; problem: ProblemSchema | null };

export async function apiRequest<T>(
  schema: z.ZodType<T>,
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
    const json = response.status === 204 ? undefined : await response.json();

    if (response.ok) return { ok: true, data: schema.parse(json) };

    return { ok: false, problem: problemSchema.safeParse(json).data ?? null };
  } catch (error) {
    console.error(error);
    return { ok: false, problem: null };
  }
}

export function generalErrorMessage(
  problem: ProblemSchema | null,
  notFound = "Ta strona już nie istnieje. Ktoś mógł ją usunąć.",
): string {
  switch (problem?.code) {
    case "UNAUTHORIZED":
      return "Sesja wygasła. Zaloguj się w nowej karcie i spróbuj ponownie.";
    case "FORBIDDEN":
      return "Tylko administrator może wykonać tę operację.";
    case "NOT_FOUND":
      return notFound;
    default:
      return "Nie udało się wykonać tej operacji. Spróbuj ponownie.";
  }
}
