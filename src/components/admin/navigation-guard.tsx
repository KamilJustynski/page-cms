"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Guard = {
  setUnsaved: (unsaved: boolean) => void;
  hasUnsaved: () => boolean;
  // Wykonuje akcję od razu, a przy niezapisanych zmianach dopiero po zgodzie.
  leave: (action: () => void) => void;
};

const GuardContext = createContext<Guard | null>(null);

export function useNavigationGuard(): Guard {
  const guard = useContext(GuardContext);
  if (!guard) throw new Error("NavigationGuard is missing");
  return guard;
}

export function NavigationGuard({ children }: { children: ReactNode }) {
  const unsaved = useRef(false);
  const pendingAction = useRef<() => void>(undefined);
  const [open, setOpen] = useState(false);

  const setUnsaved = useCallback((value: boolean) => {
    unsaved.current = value;
    // Zapis mógł się skończyć przy otwartym oknie. Pytanie jest już nieaktualne.
    if (!value) setOpen(false);
  }, []);
  const hasUnsaved = useCallback(() => unsaved.current, []);
  const leave = useCallback((action: () => void) => {
    if (!unsaved.current) {
      action();
      return;
    }
    pendingAction.current = action;
    setOpen(true);
  }, []);
  const guard = useMemo(
    () => ({ setUnsaved, hasUnsaved, leave }),
    [setUnsaved, hasUnsaved, leave],
  );

  return (
    <GuardContext.Provider value={guard}>
      {children}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Masz niezapisane zmiany</AlertDialogTitle>
            <AlertDialogDescription>
              Jeśli teraz wyjdziesz, stracisz je.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel size="lg">Zostań</AlertDialogCancel>
            <Button
              variant="destructive"
              size="lg"
              onClick={() => {
                // Dwuklik nie może wykonać akcji drugi raz.
                const action = pendingAction.current;
                pendingAction.current = undefined;
                setOpen(false);
                action?.();
              }}
            >
              Wyjdź bez zapisywania
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </GuardContext.Provider>
  );
}

export function useUnsavedChanges(unsaved: boolean) {
  const { setUnsaved } = useNavigationGuard();

  useEffect(() => {
    if (!unsaved) return;

    // Zamknięcie karty i odświeżenie: tu przeglądarka pozwala tylko na własne
    // okno. Przejść w panelu pilnuje GuardedLink.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();

    setUnsaved(true);
    window.addEventListener("beforeunload", warn);
    return () => {
      setUnsaved(false);
      window.removeEventListener("beforeunload", warn);
    };
  }, [unsaved, setUnsaved]);
}

export function GuardedLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "replace" | "scroll"> & {
  href: string;
}) {
  const router = useRouter();
  const { hasUnsaved, leave } = useNavigationGuard();

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (!hasUnsaved()) return;
        event.preventDefault();
        leave(() => router.push(href));
      }}
    />
  );
}
