"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import { slugify } from "@/lib/slug";
import {
  createPageSchema,
  pageSchema,
  type ProblemSchema,
  type Status,
} from "@/lib/validation/page";
import { statusOptions } from "./page-status";

type PageValues = {
  title: string;
  slug: string;
  status: Status;
  hasSubpage: boolean;
};
type Errors = { title?: string; slug?: string; form?: string };

const emptyPage: PageValues = {
  title: "",
  slug: "",
  status: "draft",
  hasSubpage: false,
};

function validationErrors(error: z.ZodError): Errors {
  const errors: Errors = {};

  for (const { path, code } of error.issues) {
    if (path[0] === "title") {
      errors.title ??=
        code === "too_small"
          ? "Podaj tytuł."
          : "Tytuł może mieć najwyżej 100 znaków.";
    } else if (path[0] === "slug") {
      errors.slug ??=
        code === "too_small"
          ? "Podaj adres."
          : code === "too_big"
            ? "Adres może mieć najwyżej 100 znaków."
            : "Użyj małych liter bez polskich znaków, cyfr i pojedynczych myślników, np. o-nas.";
    }
  }

  return errors;
}

function problemErrors(
  problem: ProblemSchema | null,
  notFound?: string,
): Errors {
  switch (problem?.code) {
    case "SLUG_CONFLICT":
      return { slug: "Ten adres ma już inna sekcja. Wybierz inny." };
    case "SLUG_LOCKED":
      return {
        slug: "Sekcja została w międzyczasie opublikowana. Odśwież widok.",
      };
    default:
      return { form: generalErrorMessage(problem, notFound) };
  }
}

// Bez `page` tworzy nową stronę, z `page` zmienia istniejącą.
export function PageForm({
  siteId,
  page,
}: {
  siteId: string;
  page?: PageValues & { id: string };
}) {
  const router = useRouter();
  const pagesPath = `/admin/sites/${siteId}/pages`;
  const saved: PageValues = page ?? emptyPage;
  const [values, setValues] = useState(saved);
  const [slugEdited, setSlugEdited] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();
  const titleRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);

  const slugLocked = saved.status === "published";

  function change(updates: Partial<PageValues>) {
    setValues((current) => ({ ...current, ...updates }));
  }

  function changeTitle(title: string) {
    const suggestSlug = !page && !slugEdited;
    change(suggestSlug ? { title, slug: slugify(title) } : { title });
  }

  function showErrors(next: Errors) {
    setErrors(next);
    if (next.title) titleRef.current?.focus();
    else if (next.slug) slugRef.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setErrors({});

    const parsed = createPageSchema.required().safeParse(values);
    if (!parsed.success) return showErrors(validationErrors(parsed.error));

    const { title, slug, status, hasSubpage } = parsed.data;
    const changes = {
      ...(title !== saved.title && { title }),
      ...(slug !== saved.slug && { slug }),
      ...(status !== saved.status && { status }),
      ...(hasSubpage !== saved.hasSubpage && { hasSubpage }),
    };

    if (page && Object.keys(changes).length === 0) {
      router.push(pagesPath);
      return;
    }

    startTransition(async () => {
      const result = page
        ? await apiRequest(
            pageSchema,
            `/api/v1/pages/${page.id}`,
            "PATCH",
            changes,
          )
        : await apiRequest(
            pageSchema,
            `/api/v1/sites/${siteId}/pages`,
            "POST",
            {
              title,
              slug,
            },
          );

      if (!result.ok) {
        const notFound = page
          ? undefined
          : "Ta witryna nie istnieje albo nie masz już do niej dostępu.";
        return showErrors(problemErrors(result.problem, notFound));
      }

      // Po `await` trzeba zacząć przejście od nowa, żeby formularz był
      // zablokowany aż do pojawienia się kolejnego widoku.
      startTransition(() => {
        // Nowy szkic otwiera się do dalszej edycji, zapis wraca na listę.
        router.push(page ? pagesPath : `${pagesPath}/${result.data.id}`);
        // Bez tego „Wstecz" pokazuje zapamiętane dane sprzed zapisu.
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
      {errors.form && (
        <p
          role="alert"
          className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive"
        >
          {errors.form}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Tytuł</Label>
        <Input
          ref={titleRef}
          id="title"
          value={values.title}
          onChange={(e) => changeTitle(e.target.value)}
          readOnly={pending}
          autoComplete="off"
          aria-required
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title && "title-error"}
          className="h-9"
        />
        {errors.title && (
          <p id="title-error" role="alert" className="text-sm text-destructive">
            {errors.title}
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          Nazwa w menu strony. Jej miejsce nad treścią wybierzesz przy blokach.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="slug">Adres</Label>
        <Input
          ref={slugRef}
          id="slug"
          value={values.slug}
          onChange={(e) => {
            setSlugEdited(e.target.value !== "");
            change({ slug: e.target.value });
          }}
          readOnly={pending || slugLocked}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-required
          aria-invalid={errors.slug ? true : undefined}
          aria-describedby={errors.slug ? "slug-error slug-hint" : "slug-hint"}
          className={
            slugLocked
              ? "h-9 border-border bg-muted text-muted-foreground dark:bg-transparent"
              : "h-9"
          }
        />
        {errors.slug && (
          <p id="slug-error" role="alert" className="text-sm text-destructive">
            {errors.slug}
          </p>
        )}
        <p id="slug-hint" className="text-sm text-muted-foreground">
          {slugLocked
            ? "Adres opublikowanej sekcji jest zablokowany, żeby nie zepsuć istniejących linków. Aby go zmienić, najpierw zapisz sekcję jako szkic."
            : "Końcówka adresu sekcji, np. o-nas."}
        </p>
      </div>

      {page && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="status">Status</Label>
          <NativeSelect
            id="status"
            value={values.status}
            disabled={pending}
            onChange={(e) => change({ status: e.target.value as Status })}
            className="w-full max-w-60 [&_select]:h-9"
          >
            {statusOptions.map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      )}

      {page && (
        <div className="flex flex-col gap-1.5">
          <label className="flex items-center gap-2.5 text-sm font-medium">
            <input
              type="checkbox"
              checked={values.hasSubpage}
              disabled={pending}
              onChange={(e) => change({ hasSubpage: e.target.checked })}
              aria-describedby="subpage-hint"
              className="size-4 accent-primary-ink"
            />
            Osobna podstrona
          </label>
          <p id="subpage-hint" className="text-sm text-muted-foreground">
            Na stronie głównej pojawi się tylko pierwszy blok i przycisk „Zobacz
            więcej”, a wszystkie bloki będą na podstronie.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          focusableWhenDisabled
          className="aria-disabled:opacity-50"
        >
          {pending ? "Zapisywanie…" : page ? "Zapisz" : "Utwórz szkic"}
        </Button>
      </div>
    </form>
  );
}
