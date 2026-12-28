import { requireSession } from "@/lib/auth/session";

export default async function DashboardPage() {
  await requireSession("/admin");

  return (
    <div className="mx-auto flex w-full max-w-310 flex-col gap-2 px-6 py-7">
      <h1 className="text-2xl font-semibold">Pulpit</h1>
      <p className="text-sm text-muted-foreground">
        Wkrótce pojawi się tu podsumowanie stron.
      </p>
    </div>
  );
}
