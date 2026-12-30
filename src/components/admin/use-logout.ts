import { useTransition } from "react";
import { logout } from "@/app/(panel)/admin/actions";
import { useNavigationGuard } from "./navigation-guard";

export function useLogout() {
  const [pending, startTransition] = useTransition();
  const { leave } = useNavigationGuard();

  return {
    pending,
    // Przy niezapisanych zmianach najpierw pyta.
    logout: () => {
      if (!pending) leave(() => startTransition(() => logout()));
    },
  };
}
