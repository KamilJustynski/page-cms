"use client";

import { useTransition } from "react";
import { ChevronDownIcon, LogOutIcon, UserIcon } from "lucide-react";
import { logout } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useNavigationGuard } from "./navigation-guard";

export function UserMenu({ email }: { email: string }) {
  const [pending, startTransition] = useTransition();
  const { confirmLeave } = useNavigationGuard();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="lg"
            className="min-w-0 shrink font-normal"
          />
        }
      >
        <UserIcon />
        <span className="truncate">{email}</span>
        <ChevronDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuItem
          disabled={pending}
          onClick={() => {
            if (confirmLeave()) startTransition(() => logout());
          }}
        >
          <LogOutIcon />
          Wyloguj się
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
