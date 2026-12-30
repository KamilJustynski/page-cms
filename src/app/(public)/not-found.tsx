import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nie ma takiej strony" };

export default function NotFound() {
  return (
    <main className="wrap flex min-h-dvh flex-col justify-center gap-4 py-16 font-sans text-ink">
      <h1 className="text-4xl font-medium">Nie ma takiej strony</h1>
      <p className="text-lg text-muted">
        Sprawdź, czy adres jest wpisany poprawnie.
      </p>
    </main>
  );
}
