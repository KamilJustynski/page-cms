import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Rola pochodzi z bazy, a nie z sesji, więc jej zmiana albo usunięcie konta
// działa od razu. `cache` sprawia, że layout i strona czytają ją raz.
export const getActor = cache(async () => {
  const id = (await auth())?.user?.id;
  if (!id) return null;

  return prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true, email: true },
  });
});

// Wywoływać na każdej stronie panelu: layout nie renderuje się ponownie
// przy przechodzeniu między podstronami, więc sam nie wystarczy.
export async function requireActor(pathname: string) {
  const actor = await getActor();

  if (!actor) {
    redirect(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  }

  return actor;
}

export async function requireAdmin(pathname: string) {
  const actor = await requireActor(pathname);
  if (actor.role !== "admin") notFound();

  return actor;
}
