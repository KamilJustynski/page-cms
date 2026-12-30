import { useEffect, useState } from "react";

export const MESSAGE_VISIBLE_MS = 4000;

const NO_MESSAGE = { text: "", error: false };

// Potwierdzenie znika samo, a błąd zostaje, żeby dało się go przeczytać.
export function useMessage() {
  const [message, setMessage] = useState(NO_MESSAGE);

  // Każdy komunikat jest nowym obiektem, więc powtórzony liczy czas od nowa.
  useEffect(() => {
    if (!message.text || message.error) return;
    const timer = setTimeout(() => setMessage(NO_MESSAGE), MESSAGE_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return [message, setMessage] as const;
}
