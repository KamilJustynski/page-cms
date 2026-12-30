import type { PublicSection } from "@/lib/repositories/public-site";

// Treść sekcji z edytora, także niezapisana. `id` bloku to klucz z edytora.
export type PreviewSection = Pick<
  PublicSection,
  "slug" | "title" | "titleLayout" | "blocks"
> & { lead: boolean };

// Rozmowa panelu z ramką podglądu.
export type ToPreview = {
  type: "section";
  section: PreviewSection;
  selectedId: string | null;
};
export type FromPreview = { type: "ready" } | { type: "select"; id: string };
