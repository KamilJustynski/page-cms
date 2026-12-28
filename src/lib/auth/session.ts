import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

// `cache` sprawia, że layout i strona czytają sesję raz na żądanie.
export const getSession = cache(async () => auth());

// Wywoływać na każdej stronie panelu: layout nie renderuje się ponownie
// przy przechodzeniu między podstronami, więc sam nie wystarczy.
export async function requireSession(pathname: string) {
  const session = await getSession();

  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  }

  return session;
}
