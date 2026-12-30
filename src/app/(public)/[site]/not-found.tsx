import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nie ma takiej strony" };

export default function PageNotFound() {
  return (
    <div className="wrap flex flex-col gap-4 py-24">
      <h1 className="heading-2">Nie ma takiej strony</h1>
      <p className="text-lg text-muted">
        Mogła zostać usunięta albo zmienić adres. Wybierz coś z menu u góry.
      </p>
    </div>
  );
}
