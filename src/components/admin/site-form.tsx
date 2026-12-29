"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import { siteInputSchema, siteSchema } from "@/lib/validation/site";

// Bez `site` tworzy nową witrynę, z `site` zmienia istniejącą.
export function SiteForm({ site }: { site?: { id: string; name: string } }) {
  const router = useRouter();
  const [name, setName] = useState(site?.name ?? "");
  const [nameError, setNameError] = useState("");
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();
  const nameRef = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setNameError("");
    setFormError("");

    const parsed = siteInputSchema.safeParse({ name });
    if (!parsed.success) {
      setNameError(
        parsed.error.issues[0]?.code === "too_small"
          ? "Podaj nazwę."
          : "Nazwa może mieć najwyżej 100 znaków.",
      );
      nameRef.current?.focus();
      return;
    }

    startTransition(async () => {
      const result = await apiRequest(
        siteSchema,
        site ? `/api/v1/sites/${site.id}` : "/api/v1/sites",
        site ? "PATCH" : "POST",
        parsed.data,
      );

      if (!result.ok) {
        setFormError(
          generalErrorMessage(result.problem, "Ta witryna już nie istnieje."),
        );
        return;
      }

      // Po `await` trzeba zacząć przejście od nowa, żeby formularz był
      // zablokowany aż do pojawienia się kolejnego widoku.
      startTransition(() => {
        router.push(`/admin/sites/${result.data.id}`);
        // Nazwa witryny jest też w górnym pasku, który sam się nie odświeża.
        router.refresh();
      });
    });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-5 rounded-lg border bg-card p-6"
    >
      {formError && (
        <p
          role="alert"
          className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nazwa firmy</Label>
        <Input
          ref={nameRef}
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          readOnly={pending}
          autoComplete="off"
          aria-required
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? "name-error" : undefined}
          className="h-9"
        />
        {nameError && (
          <p id="name-error" role="alert" className="text-sm text-destructive">
            {nameError}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          focusableWhenDisabled
          className="aria-disabled:opacity-50"
        >
          {pending ? "Zapisywanie…" : site ? "Zapisz" : "Utwórz witrynę"}
        </Button>
      </div>
    </form>
  );
}
