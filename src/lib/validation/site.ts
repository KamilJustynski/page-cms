import * as z from "zod";

export const siteInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(100, "Name must be at most 100 characters"),
  })
  .meta({ id: "SiteInput" });

export const siteSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "Site" });

export const siteParamsSchema = z.object({
  siteId: z.uuid("Site id must be a valid UUID"),
});

export type SiteInput = z.infer<typeof siteInputSchema>;
