import type { ComponentType, ReactNode } from "react";
import { ImageIcon, TypeIcon, type LucideIcon } from "lucide-react";
import type * as z from "zod";
import {
  createBlockSchema,
  type BlockType,
  type CreateBlockInput,
  type UpdateBlockInput,
} from "@/lib/validation/block";
import { heroThumbnails, textThumbnail } from "../layout-thumbnails";
import { HeroForm } from "./hero-form";
import { RichTextForm } from "./rich-text-form";

export type FieldErrors = Partial<Record<string, string>>;

// Wgrywaniem zajmuje się edytor, więc trwa ono także po przejściu do innego
// bloku.
export type PhotoUpload = {
  pending: boolean;
  error: string;
  start: (file: File) => void;
};

export type BlockFormProps<Data> = {
  photoUpload: PhotoUpload;
  data: Data;
  errors: FieldErrors;
  // Funkcja dostaje aktualną treść, także gdy zmiana przychodzi z opóźnieniem.
  onChange: (data: Data | ((current: Data) => Data)) => void;
};

type BlockData<Type extends BlockType> = Extract<
  CreateBlockInput,
  { type: Type }
>["data"];

type BlockDefinition<Data> = {
  label: string;
  icon: LucideIcon;
  // Rysunek w menu „Dodaj blok”.
  thumbnail: ReactNode;
  empty: Data;
  excerpt: (data: Data) => string;
  // Komunikat dla pola i kodu błędu Zod; `default` obejmuje pozostałe kody.
  messages: Record<string, Record<string, string>>;
  Form: ComponentType<BlockFormProps<Data>>;
};

// Nowy typ bloku: schemat w `lib/validation/block.ts`, formularz i wpis tutaj.
export const blockTypes: {
  [Type in BlockType]: BlockDefinition<BlockData<Type>>;
} = {
  hero: {
    label: "Zdjęcie z tekstem",
    icon: ImageIcon,
    thumbnail: heroThumbnails.photoRight,
    empty: { title: "", text: "", layout: "photoRight" },
    excerpt: (data) => data.title,
    messages: {
      title: {
        too_small: "Podaj tytuł.",
        default: "Tytuł może mieć najwyżej 100 znaków.",
      },
      text: {
        too_small: "Podaj tekst.",
        default: "Tekst może mieć najwyżej 300 znaków.",
      },
      image: {
        default: "Podaj pełny adres (https://…) albo wgraj zdjęcie.",
      },
    },
    Form: HeroForm,
  },
  richText: {
    label: "Tekst",
    icon: TypeIcon,
    thumbnail: textThumbnail,
    empty: { html: "" },
    excerpt: (data) => htmlToText(data.html),
    messages: { html: { default: "Wpisz treść." } },
    Form: RichTextForm,
  },
};

export const blockTypeNames = Object.keys(blockTypes) as BlockType[];

// TypeScript nie łączy `type` z odpowiadającą mu definicją, gdy blok jest unią.
export function definitionOf(type: BlockType) {
  return blockTypes[type] as unknown as BlockDefinition<
    CreateBlockInput["data"]
  >;
}

function htmlToText(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

export function validateBlock(
  content: CreateBlockInput,
):
  { ok: true; content: CreateBlockInput } | { ok: false; errors: FieldErrors } {
  const parsed = createBlockSchema.safeParse(content);
  if (parsed.success) return { ok: true, content: parsed.data };

  const { messages } = blockTypes[content.type];
  const errors: FieldErrors = {};

  for (const { path, code } of parsed.error.issues as z.core.$ZodIssue[]) {
    const field = String(path[1]);
    errors[field] ??= messages[field]?.[code] ?? messages[field]?.default;
  }

  return { ok: false, errors };
}

// API pomija brakujące pola, więc usunięcie obrazka trzeba wysłać jako `null`.
export function toUpdate(content: CreateBlockInput): UpdateBlockInput {
  if (content.type !== "hero") return content;
  return {
    type: content.type,
    data: { ...content.data, image: content.data.image ?? null },
  };
}
