"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "./actions";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(login, null);
  // Komunikat znika na czas wysyłki, żeby czytnik ekranu odczytał go ponownie
  // także wtedy, gdy kolejna próba kończy się tym samym błędem.
  const error = pending ? null : state;
  const errorProps = error?.invalidCredentials
    ? { "aria-invalid": true, "aria-describedby": "login-error" }
    : {};

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {error && (
        <p
          id="login-error"
          role="alert"
          className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive"
        >
          {error.error}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state?.email}
          className="h-9"
          {...errorProps}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Hasło</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-9"
          {...errorProps}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        focusableWhenDisabled
        className="aria-disabled:opacity-50"
      >
        {pending ? "Logowanie…" : "Zaloguj się"}
      </Button>
    </form>
  );
}
