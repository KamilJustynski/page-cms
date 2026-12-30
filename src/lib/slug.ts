export const SLUG_MAX_LENGTH = 100;

// Adresy zajęte przez panel. Witryna leży obok nich, więc nie może ich przejąć.
export const RESERVED_SLUGS = [
  "admin",
  "api",
  "login",
  "media",
  "panel",
  "static",
  "www",
];

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      // "ł" nie rozkłada się na literę i znak diakrytyczny jak "ą" czy "ż".
      .replaceAll("ł", "l")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, SLUG_MAX_LENGTH)
      .replace(/^-|-$/g, "")
  );
}
