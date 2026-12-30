"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

export default function PageNotFound() {
  const { siteId } = useParams<{ siteId: string }>();

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col items-start gap-4 px-6 py-7">
      <h1 className="text-2xl font-semibold">Nie ma takiej sekcji</h1>
      <p className="text-sm text-muted-foreground">
        Mogła zostać usunięta albo link jest niepoprawny.
      </p>
      <Link
        href={`/admin/sites/${siteId}/pages`}
        className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
      >
        Wróć do listy sekcji
      </Link>
    </div>
  );
}
