import type { Prisma } from "@/generated/prisma/client";
import type { UserRole } from "@/generated/prisma/enums";

// Osoba, w której imieniu działa zapytanie. Repozytoria wymagają jej jako
// pierwszego argumentu, więc nie da się pominąć sprawdzenia dostępu.
export type Actor = { id: string; role: UserRole };

// Jedyne miejsce, które decyduje, kto widzi którą witrynę.
export function accessibleSites(actor: Actor): Prisma.SiteWhereInput {
  if (actor.role === "admin") return {};
  return { members: { some: { userId: actor.id } } };
}
