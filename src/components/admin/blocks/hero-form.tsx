"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { HeroData } from "@/lib/validation/block";
import { BlockField, fieldProps } from "./block-field";
import { LayoutPicker } from "../layout-picker";
import { heroThumbnails } from "../layout-thumbnails";
import type { BlockFormProps } from "./block-types";

const TITLE_MAX = 100;
const TEXT_MAX = 300;

const layouts = [
  {
    value: "opening",
    label: "Duży początek strony",
    thumbnail: heroThumbnails.opening,
  },
  {
    value: "photoRight",
    label: "Zdjęcie po prawej",
    thumbnail: heroThumbnails.photoRight,
  },
  {
    value: "photoLeft",
    label: "Zdjęcie po lewej",
    thumbnail: heroThumbnails.photoLeft,
  },
] as const;

export function HeroForm({ data, errors, onChange }: BlockFormProps<HeroData>) {
  return (
    <>
      <LayoutPicker
        name="block-layout"
        legend="Układ"
        hint={data.image ? undefined : "Zdjęcie dodasz na dole formularza."}
        options={[...layouts]}
        value={data.layout}
        onChange={(layout) => onChange({ ...data, layout })}
      />

      <BlockField
        id="block-title"
        label="Tytuł"
        note={`${data.title.length} / ${TITLE_MAX}`}
        error={errors.title}
      >
        <Input
          {...fieldProps("block-title", errors.title)}
          value={data.title}
          maxLength={TITLE_MAX}
          onChange={(e) => onChange({ ...data, title: e.target.value })}
          autoComplete="off"
          aria-required
          className="h-9"
        />
      </BlockField>

      <BlockField
        id="block-text"
        label="Tekst"
        note={`${data.text.length} / ${TEXT_MAX}`}
        error={errors.text}
      >
        <textarea
          {...fieldProps("block-text", errors.text)}
          value={data.text}
          maxLength={TEXT_MAX}
          rows={4}
          onChange={(e) => onChange({ ...data, text: e.target.value })}
          aria-required
          className="w-full resize-y rounded-lg border border-input px-2.5 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30"
        />
      </BlockField>

      <BlockField
        id="block-image"
        label="Zdjęcie"
        note="opcjonalne"
        error={errors.image}
      >
        <div className="flex flex-wrap gap-2">
          <Input
            {...fieldProps("block-image", errors.image)}
            value={data.image ?? ""}
            placeholder="https://… lub /zdjecie.jpg"
            onChange={(e) =>
              onChange({ ...data, image: e.target.value || undefined })
            }
            autoComplete="off"
            className="h-9 w-auto flex-[1_1_14rem]"
          />
          {data.image && (
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                onChange({ ...data, image: undefined });
                document.getElementById("block-image")?.focus();
              }}
            >
              Usuń zdjęcie
            </Button>
          )}
        </div>
      </BlockField>
    </>
  );
}
