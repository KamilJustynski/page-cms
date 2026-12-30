"use client";

import { Input } from "@/components/ui/input";
import type { HeroData } from "@/lib/validation/block";
import { BlockField, fieldProps } from "./block-field";
import { LayoutPicker } from "../layout-picker";
import { heroThumbnails } from "../layout-thumbnails";
import type { BlockFormProps } from "./block-types";
import { PhotoField } from "./photo-field";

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
  {
    value: "background",
    label: "Zdjęcie w tle",
    thumbnail: heroThumbnails.background,
  },
] as const;

function layoutHint({ image, layout }: HeroData) {
  if (image) return undefined;
  return layout === "background"
    ? "Bez zdjęcia tło ma kolor firmy. Zdjęcie dodasz na dole formularza."
    : "Zdjęcie dodasz na dole formularza.";
}

export function HeroForm({
  photoUpload,
  data,
  errors,
  onChange,
}: BlockFormProps<HeroData>) {
  return (
    <>
      <LayoutPicker
        name="block-layout"
        legend="Układ"
        hint={layoutHint(data)}
        options={[...layouts]}
        value={data.layout}
        onChange={(layout) => onChange((current) => ({ ...current, layout }))}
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
          onChange={(e) =>
            onChange((current) => ({ ...current, title: e.target.value }))
          }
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
          onChange={(e) =>
            onChange((current) => ({ ...current, text: e.target.value }))
          }
          aria-required
          className="w-full resize-y rounded-lg border border-input px-2.5 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30"
        />
      </BlockField>

      <PhotoField
        upload={photoUpload}
        image={data.image}
        error={errors.image}
        // Wgrywanie trwa, a w tym czasie można dalej pisać w innych polach.
        onChange={(image) => onChange((current) => ({ ...current, image }))}
      />
    </>
  );
}
