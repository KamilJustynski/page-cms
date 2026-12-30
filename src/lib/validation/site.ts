import * as z from "zod";
import { SiteColor, SiteShape } from "@/generated/prisma/enums";
import { RESERVED_SLUGS } from "@/lib/slug";
import { slugSchema } from "./page";

const nameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(100, "Name must be at most 100 characters");

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in the HH:MM format");

// Siedem dni od poniedziałku. `null` oznacza dzień, w którym jest zamknięte.
export const openingHoursSchema = z
  .array(
    z
      .object({ open: timeSchema, close: timeSchema })
      .refine(({ open, close }) => open < close, {
        message: "Closing time must be later than opening time",
      })
      .nullable(),
  )
  .length(7, "Opening hours must cover seven days")
  .meta({ id: "OpeningHours" });

export const createSiteSchema = z
  .object({ name: nameSchema })
  .meta({ id: "CreateSiteInput" });

const textSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} cannot be empty, use null to remove it`)
    .max(100, `${label} must be at most 100 characters`)
    .nullable();

// Pominięte pole zostaje bez zmian, a `null` je usuwa.
export const updateSiteSchema = z
  .object({
    name: nameSchema,
    slug: slugSchema.refine((slug) => !RESERVED_SLUGS.includes(slug), {
      message: "This slug is reserved",
    }),
    phone: z
      .string()
      .trim()
      .max(30)
      .regex(/^\+?(?:[ ()-]*\d){7,15}$/, "Phone must be a valid phone number")
      .nullable(),
    email: z.email("Email must be valid").max(200).nullable(),
    street: textSchema("Street"),
    postalCode: z
      .string()
      .trim()
      .regex(/^\d{2}-\d{3}$/, "Postal code must be in the 00-000 format")
      .nullable(),
    city: textSchema("City"),
    openingHours: openingHoursSchema.nullable(),
    color: z.enum(SiteColor),
    shape: z.enum(SiteShape),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  })
  .meta({ id: "UpdateSiteInput" });

export const siteSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    slug: z.string(),
    phone: z.string().nullable(),
    email: z.string().nullable(),
    street: z.string().nullable(),
    postalCode: z.string().nullable(),
    city: z.string().nullable(),
    openingHours: openingHoursSchema.nullable(),
    logo: z.string().nullable().meta({
      description: "File name of the logo, served from /media/{logo}",
    }),
    color: z.enum(SiteColor),
    shape: z.enum(SiteShape),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "Site" });

export const siteParamsSchema = z.object({
  siteId: z.uuid("Site id must be a valid UUID"),
});

export type OpeningHours = z.infer<typeof openingHoursSchema>;
export type CreateSiteInput = z.infer<typeof createSiteSchema>;
export type UpdateSiteInput = z.infer<typeof updateSiteSchema>;

// Odpowiedź po wgraniu zdjęcia: adres do wpisania w bloku.
export const photoSchema = z
  .object({ url: z.string() })
  .meta({ id: "UploadedPhoto" });
