"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useMessage } from "@/hooks/use-message";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import { IMAGE_MAX_BYTES, imageTypes } from "@/lib/image";
import { siteSchema } from "@/lib/validation/site";
import { SettingsSection } from "./settings-section";

type Props = { siteId: string; initialLogo: string | null };

export function LogoField({ siteId, initialLogo }: Props) {
  const router = useRouter();
  const [logo, setLogo] = useState(initialLogo);
  const [message, setMessage] = useMessage();
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseRef = useRef<HTMLButtonElement>(null);

  // Bez pliku usuwa logo.
  function save(file?: File) {
    if (file && file.size > IMAGE_MAX_BYTES) {
      setMessage({
        text: "Plik jest za duży. Może mieć najwyżej 2 MB.",
        error: true,
      });
      return;
    }

    setMessage({ text: "", error: false });
    startTransition(async () => {
      const result = await apiRequest(
        siteSchema,
        `/api/v1/sites/${siteId}/logo`,
        file ? "PUT" : "DELETE",
        file,
      );
      if (!result.ok) {
        const text = generalErrorMessage(
          result.problem,
          "Ta witryna nie istnieje albo nie masz już do niej dostępu.",
        );
        setMessage({ text, error: true });
        return;
      }

      setLogo(result.data.logo);
      setMessage({
        text: file ? "Logo zapisane." : "Logo usunięte.",
        error: false,
      });
      // Przycisk „Usuń logo” właśnie zniknął, więc fokus przechodzi dalej.
      if (!file) chooseRef.current?.focus();
      router.refresh();
    });
  }

  return (
    <SettingsSection
      id="logo"
      title="Logo"
      hint="PNG, JPG lub WebP, do 2 MB. Zapisuje się od razu po wybraniu pliku. Bez logo na stronie widać nazwę firmy."
    >
      <div>
        <div className="flex flex-wrap items-center gap-4">
          {logo && (
            // Białe tło, bo logo jest zwykle przygotowane na jasną stronę.
            <span className="rounded-md border bg-white p-3">
              <Image
                src={`/media/${logo}`}
                alt="Obecne logo"
                width={240}
                height={64}
                unoptimized
                className="h-16 w-auto max-w-60 object-contain"
              />
            </span>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={Object.values(imageTypes).join(",")}
            aria-label="Plik z logo"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Pozwala wybrać ponownie ten sam plik.
              event.target.value = "";
              if (file) save(file);
            }}
          />
          <Button
            ref={chooseRef}
            type="button"
            variant="outline"
            size="lg"
            disabled={pending}
            focusableWhenDisabled
            onClick={() => inputRef.current?.click()}
            className="aria-disabled:opacity-50"
          >
            {pending ? "Zapisywanie…" : logo ? "Zmień logo" : "Wybierz logo"}
          </Button>
          {logo && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              disabled={pending}
              focusableWhenDisabled
              onClick={() => save()}
              className="text-destructive aria-disabled:opacity-50"
            >
              Usuń logo
            </Button>
          )}
        </div>
        {/* Stale obecny, bo czytnik ekranu ogłasza tylko zmiany w środku. */}
        <div role="status" className="text-sm text-muted-foreground">
          {!message.error && message.text && (
            <p className="mt-3">{message.text}</p>
          )}
        </div>
        {message.error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {message.text}
          </p>
        )}
      </div>
    </SettingsSection>
  );
}
