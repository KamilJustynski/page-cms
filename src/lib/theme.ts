const STORAGE_KEY = "theme";

// Uruchamiany w <head>, zanim przeglądarka cokolwiek narysuje. Bez zapisanego
// wyboru atrybutu nie ma i motyw zależy od ustawienia systemu.
export const themeScript = `try {
  const theme = localStorage.getItem("${STORAGE_KEY}");
  if (theme === "light" || theme === "dark")
    document.documentElement.dataset.theme = theme;
} catch {}`;

export function toggleTheme() {
  const root = document.documentElement;
  const current =
    root.dataset.theme ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";

  root.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Zablokowana pamięć przeglądarki: wybór działa do odświeżenia.
  }
}
