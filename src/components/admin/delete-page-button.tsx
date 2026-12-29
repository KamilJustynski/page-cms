"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as z from "zod";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";

export function DeletePageButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function remove() {
    if (pending) return;
    setError("");

    startTransition(async () => {
      const result = await apiRequest(
        z.undefined(),
        `/api/v1/pages/${id}`,
        "DELETE",
      );

      // 404 znaczy, że ktoś usunął stronę wcześniej, więc cel jest osiągnięty.
      if (!result.ok && result.problem?.code !== "NOT_FOUND") {
        setError(generalErrorMessage(result.problem));
        return;
      }

      router.replace("/admin/pages");
      router.refresh();
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        setError("");
      }}
    >
      <AlertDialogTrigger
        render={
          <Button variant="ghost" size="lg" className="text-destructive" />
        }
      >
        Usuń stronę
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">
            Usunąć stronę „{title}”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Strona i wszystkie jej bloki znikną na stałe. Tej operacji nie można
            cofnąć.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel
            size="lg"
            disabled={pending}
            className="aria-disabled:opacity-50"
          >
            Anuluj
          </AlertDialogCancel>
          <Button
            variant="destructive"
            size="lg"
            onClick={remove}
            disabled={pending}
            focusableWhenDisabled
            className="aria-disabled:opacity-50"
          >
            {pending ? "Usuwanie…" : "Usuń stronę"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
