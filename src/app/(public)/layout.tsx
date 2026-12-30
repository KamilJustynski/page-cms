import { Cormorant, Figtree, Literata } from "next/font/google";
import "./site.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin", "latin-ext"],
});

// Strona używa najwyżej jednej z tych czcionek, zależnie od kształtu zdjęć,
// więc przeglądarka ma pobrać tylko potrzebną.
const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  preload: false,
});
const cormorant = Cormorant({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  preload: false,
});

// Osobny główny layout: strony firm nie mają motywu ani stylów panelu.
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      data-scroll-behavior="smooth"
      className={`${figtree.variable} ${literata.variable} ${cormorant.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
