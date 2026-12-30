import * as z from "zod";
import { pageParamsSchema } from "./page";

const imageSchema = z.union([z.url(), z.string().startsWith("/")]);

export const heroLayoutSchema = z.enum([
  "opening",
  "photoRight",
  "photoLeft",
  "background",
]);

export const heroDataSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(100, "Title must be at most 100 characters"),
    text: z
      .string()
      .trim()
      .min(1, "Text is required")
      .max(300, "Text must be at most 300 characters"),
    image: imageSchema.optional(),
    layout: heroLayoutSchema.default("photoRight"),
  })
  .meta({ id: "HeroData" });

export const richTextDataSchema = z
  .object({
    html: z.string().min(1, "Rich text content is required"),
  })
  .meta({ id: "RichTextData" });

export const createBlockSchema = z
  .discriminatedUnion("type", [
    z.object({ type: z.literal("hero"), data: heroDataSchema }),
    z.object({ type: z.literal("richText"), data: richTextDataSchema }),
  ])
  .meta({ id: "CreateBlockInput" });

export const updateBlockSchema = z
  .discriminatedUnion("type", [
    z.object({
      type: z.literal("hero"),
      data: heroDataSchema
        .partial()
        // `null` usuwa obrazek, pominięcie pola zostawia go bez zmian.
        // Domyślny układ nie może nadpisać zapisanego przy zmianie innych pól.
        .extend({
          image: imageSchema.nullable().optional(),
          layout: heroLayoutSchema.optional(),
        })
        .refine((data) => Object.keys(data).length > 0, {
          message: "At least one field must be provided for update",
        }),
    }),
    z.object({
      type: z.literal("richText"),
      data: richTextDataSchema
        .partial()
        .refine((data) => Object.keys(data).length > 0, {
          message: "At least one field must be provided for update",
        }),
    }),
  ])
  .meta({ id: "UpdateBlockInput" });

export const reorderBlocksSchema = z
  .object({
    blockIds: z.array(z.uuid("Block id must be a valid UUID").toLowerCase()),
  })
  .meta({ id: "ReorderBlocksInput" });

// Kształt bloku w odpowiedzi API (opisuje wiersz z tabeli `blocks`).
// Wspólne pola są w bazie, a `type` + `data` są takie jak w `createBlockSchema`.
const blockBaseSchema = z.object({
  id: z.uuid(),
  pageId: z.uuid(),
  position: z.int(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const blockSchema = z
  .discriminatedUnion("type", [
    blockBaseSchema.extend({ type: z.literal("hero"), data: heroDataSchema }),
    blockBaseSchema.extend({
      type: z.literal("richText"),
      data: richTextDataSchema,
    }),
  ])
  .meta({ id: "Block" });

export const blockParamsSchema = pageParamsSchema.extend({
  blockId: z.uuid("Block id must be a valid UUID"),
});

export type HeroLayout = z.infer<typeof heroLayoutSchema>;
export type HeroData = z.infer<typeof heroDataSchema>;
export type RichTextData = z.infer<typeof richTextDataSchema>;
export type CreateBlockInput = z.infer<typeof createBlockSchema>;
export type UpdateBlockInput = z.infer<typeof updateBlockSchema>;
export type BlockType = CreateBlockInput["type"];
