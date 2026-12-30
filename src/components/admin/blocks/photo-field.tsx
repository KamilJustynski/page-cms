"use client";

import { useRef } from "react";
import { UploadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { imageTypes } from "@/lib/image";
import { BlockField, fieldProps } from "./block-field";
import type { PhotoUpload } from "./block-types";

type Props = {
  image: string | undefined;
  upload: PhotoUpload;
  error?: string;
  onChange: (image: string | undefined) => void;
};

export function PhotoField({ image, upload, error, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploaded = image?.startsWith("/media/") ?? false;
  const pending = upload.pending;
  const shownError = upload.error || error;

  return (
    <BlockField
      id="block-image"
      label="Zdjęcie"
      note="opcjonalne"
      error={shownError}
    >
      <div className="flex flex-wrap items-center gap-2">
        {uploaded && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt="Wgrane zdjęcie"
            className="h-9 w-14 rounded-md border object-cover"
          />
        )}
        <input
          ref={inputRef}
          type="file"
          accept={Object.values(imageTypes).join(",")}
          aria-label="Plik ze zdjęciem"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Pozwala wybrać ponownie ten sam plik.
            event.target.value = "";
            if (file) upload.start(file);
          }}
        />
        <Button
          variant="outline"
          size="lg"
          disabled={pending}
          focusableWhenDisabled
          onClick={() => inputRef.current?.click()}
          className="cursor-pointer aria-disabled:opacity-50"
        >
          <UploadIcon />
          {pending
            ? "Wgrywanie…"
            : image
              ? "Wgraj inne zdjęcie"
              : "Wgraj zdjęcie"}
        </Button>
        {image && (
          <Button
            variant="outline"
            size="lg"
            disabled={pending}
            focusableWhenDisabled
            onClick={() => {
              onChange(undefined);
              document.getElementById("block-image")?.focus();
            }}
            className="cursor-pointer aria-disabled:opacity-50"
          >
            Usuń zdjęcie
          </Button>
        )}
      </div>
      <Input
        {...fieldProps("block-image", shownError)}
        aria-describedby={
          shownError ? "block-image-error block-image-hint" : "block-image-hint"
        }
        // Adres wgranego pliku nic nie mówi, więc zastępuje go miniatura.
        value={uploaded ? "" : (image ?? "")}
        placeholder="albo wklej adres: https://…"
        disabled={pending}
        onChange={(event) => {
          onChange(event.target.value || undefined);
        }}
        autoComplete="off"
        className="h-9"
      />
      <p id="block-image-hint" className="text-sm text-muted-foreground">
        PNG, JPG lub WebP, do 10 MB. Duże zdjęcie zmniejszy się samo.
      </p>
    </BlockField>
  );
}
