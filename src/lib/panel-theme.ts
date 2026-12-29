import type { SiteColor } from "@/generated/prisma/enums";

type Tone = {
  // Tło przycisków i tekst na nim.
  fill: string;
  onFill: string;
  // Linki, obramowania i fokus. Musi być czytelny na tle panelu.
  ink: string;
  // Tło zaznaczonych pozycji.
  soft: string;
};

const onLight = "#ffffff";
const onDark = "#1c1917";

const light = (fill: string, soft: string): Tone => ({
  fill,
  onFill: onLight,
  ink: fill,
  soft,
});
const dark = (fill: string, soft: string): Tone => ({
  fill,
  onFill: onDark,
  ink: fill,
  soft,
});

// `teal` powtarza domyślne kolory panelu z `globals.css`.
export const panelTones: Record<SiteColor, { light: Tone; dark: Tone }> = {
  red: { light: light("#c4232b", "#fbe9e8"), dark: dark("#f87171", "#4a2321") },
  green: {
    light: light("#1f7a3d", "#e4f2e6"),
    dark: dark("#4ade80", "#1d3d27"),
  },
  yellow: {
    // Żółty jest za jasny na linki i obramowania na białym tle.
    light: { fill: "#f7c600", onFill: onDark, ink: "#785c00", soft: "#fff5cc" },
    dark: dark("#f7c600", "#423811"),
  },
  blue: {
    light: light("#1f5fd0", "#e5edfc"),
    dark: dark("#60a5fa", "#1e3354"),
  },
  teal: {
    light: light("#0f766e", "#ddf0ec"),
    dark: dark("#2dd4bf", "#173a35"),
  },
  purple: {
    light: light("#7440c8", "#efe8fb"),
    dark: dark("#a78bfa", "#362a54"),
  },
  pink: {
    light: light("#c72c7a", "#fce7f1"),
    dark: dark("#f472b6", "#472137"),
  },
  graphite: {
    light: light("#33383d", "#e6e9ec"),
    dark: dark("#c3cad1", "#383c41"),
  },
};

export function panelThemeCss(color: SiteColor): string {
  const tones = panelTones[color];
  const pair = (key: keyof Tone) =>
    `light-dark(${tones.light[key]}, ${tones.dark[key]})`;

  // Podwojony selektor wygrywa z `globals.css` niezależnie od kolejności.
  // Starsze przeglądarki bez `light-dark()` zostają przy kolorach domyślnych.
  return `@supports (color: light-dark(#fff, #000)) {
  :root:root {
    --primary: ${pair("fill")};
    --primary-foreground: ${pair("onFill")};
    --primary-ink: ${pair("ink")};
    --ring: ${pair("ink")};
    --sidebar-accent: ${pair("soft")};
    --sidebar-ring: ${pair("ink")};
  }
}`;
}
