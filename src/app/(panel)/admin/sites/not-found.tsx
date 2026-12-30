import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function SiteNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-240 flex-col items-start gap-4 px-6 py-7">
      <h1 className="text-2xl font-semibold">Nie znaleziono</h1>
      <p className="text-sm text-muted-foreground">
        Ten widok nie istnieje albo nie masz do niego dostępu.
      </p>
      <Link
        href="/admin"
        className={buttonVariants({ variant: "outline", size: "lg" })}
      >
        Wróć do początku panelu
      </Link>
    </div>
  );
}
