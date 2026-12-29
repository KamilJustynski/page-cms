import type { SiteColor, SiteShape } from "@/generated/prisma/enums";

// Klient wybiera tylko z tych list, więc nie złoży nieczytelnego zestawu.
export const siteColors: Record<SiteColor, { label: string; accent: string }> =
  {
    red: { label: "Czerwony", accent: "#c4232b" },
    green: { label: "Zielony", accent: "#1f7a3d" },
    yellow: { label: "Żółty", accent: "#f7c600" },
    blue: { label: "Niebieski", accent: "#1f5fd0" },
    teal: { label: "Morski", accent: "#0b7a75" },
    purple: { label: "Fioletowy", accent: "#7440c8" },
    pink: { label: "Różowy", accent: "#c72c7a" },
    graphite: { label: "Grafitowy", accent: "#33383d" },
  };

export const siteShapes: Record<
  SiteShape,
  { label: string; description: string; background: string; radius: string }
> = {
  arch: {
    label: "Łuk",
    description: "Spokojne nagłówki szeryfowe, ciepłe tło",
    background: "#f6f3ee",
    radius: "999px 999px 4px 4px",
  },
  rounded: {
    label: "Zaokrąglone rogi",
    description: "Proste nagłówki, prawie białe tło",
    background: "#f8f7f4",
    radius: "10px",
  },
  oval: {
    label: "Owal",
    description: "Ozdobne nagłówki szeryfowe, lekko różowe tło",
    background: "#faf3f0",
    radius: "999px",
  },
};
