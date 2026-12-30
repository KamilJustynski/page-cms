import sanitizeHtml from "sanitize-html";

// Treść bloku trafia na stronę jako HTML, a API przyjmuje dowolny tekst.
// Zostaje tylko to, co potrafi wstawić edytor w panelu.
// `nested` obniża nagłówki o poziom, gdy nad treścią stoi już tytuł sekcji.
export function sanitizeRichText(html: string, nested: boolean): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "h2",
      "h3",
      "h4",
      "strong",
      "em",
      "ul",
      "ol",
      "li",
      "a",
    ],
    allowedAttributes: { a: ["href"], ol: ["start"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: nested ? { h2: "h3", h3: "h4" } : {},
  });
}
