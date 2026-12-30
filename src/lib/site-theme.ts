import type { SiteColor, SiteShape } from "@/generated/prisma/enums";

type ColorTheme = {
  label: string;
  // Przyciski i tekst na nich.
  accent: string;
  onAccent: string;
  // Linki i telefon. Żółty jest za jasny na tekst, więc ma ciemniejszy odcień.
  ink: string;
  // Tło kontaktu i linie na nim.
  soft: string;
  softLine: string;
};

const color = (
  label: string,
  accent: string,
  ink: string,
  soft: string,
  softLine: string,
  onAccent = "#ffffff",
): ColorTheme => ({ label, accent, onAccent, ink, soft, softLine });

// Klient wybiera tylko z tych list, więc nie złoży nieczytelnego zestawu.
export const siteColors: Record<SiteColor, ColorTheme> = {
  red: color("Czerwony", "#c4232b", "#b01e26", "#fbe9e8", "#f0b3b0"),
  green: color("Zielony", "#1f7a3d", "#1b6c36", "#e4f2e6", "#a9d3b2"),
  yellow: color("Żółty", "#f7c600", "#785c00", "#fff5cc", "#fadf7a", "#221c00"),
  blue: color("Niebieski", "#1f5fd0", "#1b54b8", "#e5edfc", "#a9c4f5"),
  teal: color("Morski", "#0b7a75", "#0a6b67", "#ddf1ef", "#93d0cb"),
  purple: color("Fioletowy", "#7440c8", "#6836b5", "#efe8fb", "#c9b2f0"),
  pink: color("Różowy", "#c72c7a", "#b0256b", "#fce7f1", "#f2abcc"),
  graphite: color("Grafitowy", "#33383d", "#33383d", "#eceef0", "#bfc5ca"),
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
