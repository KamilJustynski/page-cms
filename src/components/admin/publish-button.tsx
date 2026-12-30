"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MESSAGE_VISIBLE_MS } from "@/hooks/use-message";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import { pageSchema, type Status } from "@/lib/validation/page";
import { useNavigationGuard } from "./navigation-guard";

const UNSAVED = "Najpierw zapisz zmiany w blokach.";

function visibility(status: Status, empty: boolean) {
  if (status === "draft") return "To szkic, odwiedzający go nie widzą.";
  if (status === "archived") {
    return "Sekcja jest w archiwum, odwiedzający jej nie widzą.";
  }
  return empty
    ? "Dodaj i zapisz blok, żeby sekcja pojawiła się na stronie."
    : "Sekcja jest widoczna na stronie.";
}

export function PublishButton({
  id,
  status,
  empty,
}: {
  id: string;
  status: Status;
  empty: boolean;
}) {
  const router = useRouter();
  const { hasUnsaved } = useNavigationGuard();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const published = status === "published";

  // Po zapisaniu bloków ta uwaga jest nieaktualna, więc sama znika.
  useEffect(() => {
    if (error !== UNSAVED) return;
    const timer = setTimeout(() => setError(""), MESSAGE_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [error]);

  function toggle() {
    if (pending) return;
    // Na stronę trafiłaby starsza, zapisana treść.
    if (!published && hasUnsaved()) return setError(UNSAVED);
    setError("");

    startTransition(async () => {
      const result = await apiRequest(
        pageSchema,
        `/api/v1/pages/${id}`,
        "PATCH",
        { status: published ? "draft" : "published" },
      );
      if (!result.ok) return setError(generalErrorMessage(result.problem));
      // Po `await` trzeba zacząć przejście od nowa.
      startTransition(() => router.refresh());
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
      {/* Stale obecny, bo czytnik ekranu ogłasza tylko zmiany w środku. */}
      <p role="status" className="text-sm text-muted-foreground">
        {error ? (
          <span className="text-destructive">{error}</span>
        ) : (
          visibility(status, empty)
        )}
      </p>
      <Button
        variant={published ? "outline" : "default"}
        size="lg"
        onClick={toggle}
        disabled={pending}
        focusableWhenDisabled
        className="cursor-pointer aria-disabled:opacity-50"
      >
        {pending ? "Zapisywanie…" : published ? "Ukryj" : "Opublikuj"}
      </Button>
    </div>
  );
}
