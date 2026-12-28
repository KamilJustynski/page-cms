const DEFAULT_PATH = "/admin";
const BASE = "http://localhost";

// Zwraca wyłącznie ścieżkę w obrębie aplikacji. Bez tego link
// `/login?callbackUrl=https://…` przekierowałby po logowaniu na obcą stronę.
export function safeCallbackPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return DEFAULT_PATH;
  if (!URL.canParse(value, BASE)) return DEFAULT_PATH;

  const url = new URL(value, BASE);
  // `//host` i `/\host` też zaczynają się od "/", ale prowadzą na inną domenę.
  if (url.origin !== BASE) return DEFAULT_PATH;
  // `/.//host` staje się `//host` dopiero po uproszczeniu ścieżki.
  if (url.pathname.startsWith("//")) return DEFAULT_PATH;
  // Zalogowana osoba na /login jest przekierowywana, więc powstałaby pętla.
  if (url.pathname === "/login") return DEFAULT_PATH;

  return url.pathname + url.search;
}
