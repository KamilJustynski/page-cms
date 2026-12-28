import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { safeCallbackPath } from "@/lib/auth/callback-url";
import { getSession } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Logowanie – Page CMS",
  robots: { index: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const callbackUrl = safeCallbackPath((await searchParams).callbackUrl);

  if (await getSession()) redirect(callbackUrl);

  return (
    <main className="flex flex-1 items-center justify-center bg-sidebar p-6">
      <div className="flex w-full max-w-90 flex-col gap-5 rounded-lg border bg-card p-7">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold">Logowanie</h1>
          <p className="text-sm text-muted-foreground">
            Panel administracyjny Page CMS
          </p>
        </div>
        <LoginForm callbackUrl={callbackUrl} />
      </div>
    </main>
  );
}
