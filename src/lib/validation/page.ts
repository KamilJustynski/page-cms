import * as z from "zod";
import { PageStatus, SectionTitleLayout } from "@/generated/prisma/enums";

export const statusEnum = z.enum(PageStatus);

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(100, "Slug must be at most 100 characters")
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Slug must be lowercase, alphanumeric, and can include hyphens between words",
  );

export const createPageSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(100, "Title must be at most 100 characters"),
    slug: slugSchema,
    status: statusEnum.optional(),
    hasSubpage: z.boolean().optional().meta({
      description:
        "Show only the first block on the home page and all of them on a separate page",
    }),
    titleLayout: z.enum(SectionTitleLayout).optional().meta({
      description: "Where the title stands relative to the blocks",
    }),
  })
  .meta({ id: "CreatePageInput" });

export const updatePageSchema = createPageSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  })
  .meta({ id: "UpdatePageInput" });

export const reorderPagesSchema = z
  .object({
    pageIds: z.array(z.uuid("Page id must be a valid UUID").toLowerCase()),
  })
  .meta({ id: "ReorderPagesInput" });

export const pageSchema = z
  .object({
    id: z.uuid(),
    siteId: z.uuid(),
    slug: z.string(),
    title: z.string(),
    status: statusEnum,
    position: z.int(),
    hasSubpage: z.boolean(),
    titleLayout: z.enum(SectionTitleLayout),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "Page" });

export const problemSchema = z
  .object({
    type: z.string(),
    title: z.string(),
    status: z.number(),
    detail: z.string().optional(),
    code: z.enum([
      "SERVER_ERROR",
      "INVALID_JSON",
      "SLUG_CONFLICT",
      "SLUG_LOCKED",
      "NOT_FOUND",
      "INVALID_DATA",
      "UNAUTHORIZED",
      "FORBIDDEN",
      "FILE_TOO_LARGE",
      "UNSUPPORTED_FILE",
      "BLOCK_TYPE_MISMATCH",
      "BLOCK_ORDER_MISMATCH",
      "PAGE_ORDER_MISMATCH",
    ]),
    invalidFields: z
      .array(z.object({ name: z.string(), reason: z.string() }))
      .optional(),
  })
  .meta({ id: "Problem" });

export const pageParamsSchema = z.object({
  id: z.uuid("Page id must be a valid UUID"),
});

// Filtry pochodzą z adresu, więc błędna wartość jest pomijana, a nie zgłaszana.
export const pageFiltersSchema = z.object({
  query: z
    .string()
    .trim()
    .max(100)
    // Postgres nie przyjmuje bajtu zerowego w tekście.
    .refine((text) => !text.includes("\0"))
    .catch(""),
  status: statusEnum.optional().catch(undefined),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;
export type Status = z.infer<typeof statusEnum>;
export type ProblemSchema = z.infer<typeof problemSchema>;
export type PageFilters = z.infer<typeof pageFiltersSchema>;
