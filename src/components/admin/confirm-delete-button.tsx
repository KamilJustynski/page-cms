"use client";

import { useState, useTransition } from "react";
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

type Props = {
  label: string;
  title: string;
  description: string;
  // Zwraca komunikat błędu albo `null`. Po udanym usunięciu okno znika razem
  // z elementem, którego dotyczyło.
  onConfirm: () => Promise<string | null>;
};

export function ConfirmDeleteButton({
  label,
  title,
  description,
  onConfirm,
}: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function confirm() {
    if (pending) return;
    setError("");
    startTransition(async () => {
      setError((await onConfirm()) ?? "");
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
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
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
            onClick={confirm}
            disabled={pending}
            focusableWhenDisabled
            className="aria-disabled:opacity-50"
          >
            {pending ? "Usuwanie…" : label}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
