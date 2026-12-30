"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type * as z from "zod";
import type { SiteColor, SiteShape } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MESSAGE_VISIBLE_MS } from "@/hooks/use-message";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import {
  siteSchema,
  updateSiteSchema,
  type OpeningHours,
} from "@/lib/validation/site";
import { BlockField, fieldProps } from "../blocks/block-field";
import { useUnsavedChanges } from "../navigation-guard";
import { PanelTheme } from "../panel-theme";
import { AppearanceFields } from "./appearance-fields";
import { LogoField } from "./logo-field";
import { closedWeek, OpeningHoursField } from "./opening-hours-field";
import { SettingsSection } from "./settings-section";

export type SiteSettings = {
  name: string;
  slug: string;
  phone: string | null;
  email: string | null;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  openingHours: OpeningHours | null;
  color: SiteColor;
  shape: SiteShape;
};

const adminFields = [
  { id: "name", label: "Nazwa firmy" },
  { id: "slug", label: "Adres strony" },
] as const;

const contactFields = [
  { id: "phone", label: "Telefon", type: "tel" },
  { id: "email", label: "E-mail", type: "email" },
  { id: "street", label: "Ulica i numer", type: "text" },
  { id: "postalCode", label: "Kod pocztowy", type: "text" },
  { id: "city", label: "Miejscowość", type: "text" },
] as const;

type TextField = "name" | "slug" | (typeof contactFields)[number]["id"];

const messages: Record<TextField, string> = {
  name: "Podaj nazwę, najwyżej 100 znaków.",
  slug: "Użyj małych liter bez polskich znaków, cyfr i pojedynczych myślników, np. moja-firma.",
  phone: "Podaj poprawny numer, np. +48 600 000 000.",
  email: "Podaj poprawny adres, np. kontakt@example.com.",
  street: "Ulica może mieć najwyżej 100 znaków.",
  postalCode: "Podaj kod w formacie 00-000.",
  city: "Miejscowość może mieć najwyżej 100 znaków.",
};

type Errors = {
  fields: Partial<Record<TextField, string>>;
  days: Record<number, string>;
  form: string;
};

const noErrors: Errors = { fields: {}, days: {}, form: "" };

function validationErrors(error: z.ZodError): Errors {
  const errors: Errors = { fields: {}, days: {}, form: "" };

  for (const { path, code } of error.issues) {
    if (path[0] === "openingHours") {
      // Błąd konkretnej godziny ma dłuższą ścieżkę niż błąd ich kolejności.
      errors.days[Number(path[1])] ??=
        path.length > 2
          ? "Podaj godzinę otwarcia i zamknięcia."
          : "Godzina zamknięcia musi być późniejsza niż godzina otwarcia.";
    } else {
      const field = path[0] as TextField;
      errors.fields[field] =
        // Tylko lista zajętych adresów zgłasza własny rodzaj błędu.
        field === "slug" && code === "custom"
          ? "Ten adres jest zajęty przez panel. Wybierz inny."
          : messages[field];
    }
  }

  return errors;
}

function toFormValues(site: SiteSettings) {
  return {
    ...site,
    phone: site.phone ?? "",
    email: site.email ?? "",
    street: site.street ?? "",
    postalCode: site.postalCode ?? "",
    city: site.city ?? "",
    openingHours: site.openingHours ?? closedWeek,
  };
}

type FormValues = ReturnType<typeof toFormValues>;

// Zwraca tylko zmienione pola, żeby nie nadpisać cudzych zmian w pozostałych.
function changedValues(site: SiteSettings, values: FormValues) {
  const next: SiteSettings = {
    ...values,
    name: values.name.trim(),
    slug: values.slug.trim(),
    phone: values.phone.trim() || null,
    email: values.email.trim() || null,
    street: values.street.trim() || null,
    postalCode: values.postalCode.trim() || null,
    city: values.city.trim() || null,
    openingHours: values.openingHours.some(Boolean)
      ? values.openingHours
      : null,
  };

  return Object.fromEntries(
    Object.entries(next).filter(
      ([key, value]) =>
        JSON.stringify(value) !==
        JSON.stringify(site[key as keyof SiteSettings]),
    ),
  );
}

type Props = {
  siteId: string;
  site: SiteSettings;
  logo: string | null;
  // Nazwę i adres zmienia tylko administrator.
  isAdmin: boolean;
};

export function SiteSettingsForm({ siteId, site, logo, isAdmin }: Props) {
  const router = useRouter();
  // Zapis logo odświeża `site`. Zmiany liczą się względem danych z chwili
  // otwarcia lub zapisu, inaczej cudza nowsza zmiana wyglądałaby na cofniętą.
  const [saved, setSaved] = useState(site);
  const [values, setValues] = useState(() => toFormValues(saved));
  const [errors, setErrors] = useState(noErrors);
  const [message, setMessage] = useState<{ text: string } | null>(null);
  // Bez `useTransition`, bo ono blokowałoby pola aż do końca `router.refresh()`.
  const [pending, setPending] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const changes = changedValues(saved, values);
  const unsaved = Object.keys(changes).length > 0;
  useUnsavedChanges(unsaved);

  // Każdy komunikat jest nowym obiektem, więc powtórzony liczy czas od nowa.
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), MESSAGE_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  function change(updates: Partial<FormValues>) {
    // Pola zostają włączone, bo wyłączenie zabrałoby fokus klawiaturze.
    if (pending) return;
    setMessage(null);
    setValues((current) => ({ ...current, ...updates }));
  }

  function showAtTop(text: string) {
    // Użytkownik mógł wyjść, zanim zapis się skończył.
    if (!headingRef.current) return;
    setMessage({ text });
    headingRef.current.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setErrors(noErrors);

    if (!unsaved) {
      showAtTop("Nie ma zmian do zapisania.");
      return;
    }

    const parsed = updateSiteSchema.safeParse(changes);
    if (!parsed.success) {
      const next = validationErrors(parsed.error);
      setErrors(next);
      const field = ["name", "slug", ...contactFields.map(({ id }) => id)].find(
        (id) => id in next.fields,
      );
      const day = Object.keys(next.days)[0];
      document.getElementById(field ?? `day-${day}`)?.focus();
      return;
    }

    setPending(true);
    const result = await apiRequest(
      siteSchema,
      `/api/v1/sites/${siteId}`,
      "PATCH",
      parsed.data,
    );
    setPending(false);

    if (!result.ok && result.problem?.code === "SLUG_CONFLICT") {
      const slug = "Ten adres ma już inna witryna. Wybierz inny.";
      setErrors({ ...noErrors, fields: { slug } });
      document.getElementById("slug")?.focus();
      return;
    }
    if (!result.ok) {
      const form = generalErrorMessage(
        result.problem,
        "Ta witryna nie istnieje albo nie masz już do niej dostępu.",
      );
      setErrors({ ...noErrors, form });
      return;
    }

    // Odpowiedź zawiera też zmiany zapisane w międzyczasie przez innych.
    setSaved(result.data);
    setValues(toFormValues(result.data));
    showAtTop("Zapisano zmiany.");
    // Nazwa witryny jest też w górnym pasku, który sam się nie odświeża.
    router.refresh();
  }

  return (
    <>
      {/* Podgląd wybranego koloru jeszcze przed zapisem. */}
      <PanelTheme color={values.color} />
      {/* Komunikat stoi obok nagłówka, żeby zniknięcie nie ruszało formularza. */}
      <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-semibold outline-none"
        >
          Ustawienia portalu
        </h1>
        {/* Stale obecny, bo czytnik ekranu ogłasza tylko zmiany w środku. */}
        <div role="status" className="text-sm">
          {message && (
            <p className="rounded-md bg-success px-3 py-2 text-success-foreground">
              {message.text}
            </p>
          )}
        </div>
      </div>
      <LogoField siteId={siteId} initialLogo={logo} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <SettingsSection
          id="company"
          title="Dane firmy"
          hint="Puste pola nie pojawią się na stronie."
        >
          {adminFields.map(({ id, label }) => (
            <BlockField
              key={id}
              id={id}
              label={label}
              note={isAdmin ? undefined : "zmienia administrator"}
              error={errors.fields[id]}
            >
              <Input
                {...fieldProps(id, errors.fields[id])}
                value={values[id]}
                onChange={(e) => change({ [id]: e.target.value })}
                readOnly={!isAdmin}
                autoComplete="off"
                autoCapitalize={id === "slug" ? "none" : undefined}
                spellCheck={id === "slug" ? false : undefined}
                aria-required={isAdmin}
                className={
                  isAdmin
                    ? "h-9"
                    : "h-9 border-border bg-muted text-muted-foreground dark:bg-transparent"
                }
              />
              {id === "slug" && isAdmin && (
                <p className="text-sm text-muted-foreground">
                  Po zmianie dotychczasowe linki do strony przestaną działać.
                </p>
              )}
            </BlockField>
          ))}
          <div className="grid gap-5 sm:grid-cols-2">
            {contactFields.map(({ id, label, type }) => (
              <BlockField
                key={id}
                id={id}
                label={label}
                error={errors.fields[id]}
              >
                <Input
                  {...fieldProps(id, errors.fields[id])}
                  type={type}
                  value={values[id]}
                  onChange={(e) => change({ [id]: e.target.value })}
                  autoComplete="off"
                  className="h-9"
                />
              </BlockField>
            ))}
          </div>
        </SettingsSection>

        <SettingsSection
          id="hours"
          title="Godziny otwarcia"
          hint="Zaznacz dni, w które firma jest czynna. Bez zaznaczonych dni godziny nie pojawią się na stronie."
        >
          <OpeningHoursField
            value={values.openingHours}
            errors={errors.days}
            onChange={(openingHours) => change({ openingHours })}
          />
        </SettingsSection>

        <SettingsSection id="appearance" title="Wygląd strony">
          <AppearanceFields
            color={values.color}
            shape={values.shape}
            onChange={change}
          />
        </SettingsSection>

        {errors.form && (
          <p
            role="alert"
            className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive"
          >
            {errors.form}
          </p>
        )}
        <div>
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            focusableWhenDisabled
            className="aria-disabled:opacity-50"
          >
            {pending ? "Zapisywanie…" : "Zapisz"}
          </Button>
        </div>
      </form>
    </>
  );
}
