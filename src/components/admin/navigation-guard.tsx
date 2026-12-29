"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import Link from "next/link";

type Guard = {
  setUnsaved: (unsaved: boolean) => void;
  // Zwraca `false`, gdy użytkownik woli zostać na stronie.
  confirmLeave: () => boolean;
};

const GuardContext = createContext<Guard | null>(null);

export function useNavigationGuard(): Guard {
  const guard = useContext(GuardContext);
  if (!guard) throw new Error("NavigationGuard is missing");
  return guard;
}

export function NavigationGuard({ children }: { children: ReactNode }) {
  const unsaved = useRef(false);

  const setUnsaved = useCallback((value: boolean) => {
    unsaved.current = value;
  }, []);
  const confirmLeave = useCallback(
    () =>
      !unsaved.current ||
      window.confirm("Masz niezapisane zmiany. Wyjść bez zapisywania?"),
    [],
  );
  const guard = useMemo(
    () => ({ setUnsaved, confirmLeave }),
    [setUnsaved, confirmLeave],
  );

  return (
    <GuardContext.Provider value={guard}>{children}</GuardContext.Provider>
  );
}

export function useUnsavedChanges(unsaved: boolean) {
  const { setUnsaved } = useNavigationGuard();

  useEffect(() => {
    if (!unsaved) return;

    // Zamknięcie karty i odświeżenie; przejścia w panelu pilnuje GuardedLink.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();

    setUnsaved(true);
    window.addEventListener("beforeunload", warn);
    return () => {
      setUnsaved(false);
      window.removeEventListener("beforeunload", warn);
    };
  }, [unsaved, setUnsaved]);
}

export function GuardedLink(props: ComponentProps<typeof Link>) {
  const { confirmLeave } = useNavigationGuard();

  return (
    <Link
      {...props}
      onNavigate={(event) => {
        if (!confirmLeave()) event.preventDefault();
      }}
    />
  );
}
