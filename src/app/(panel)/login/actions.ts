"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { safeCallbackPath } from "@/lib/auth/callback-url";

export type LoginState = {
  error: string;
  email: string;
  invalidCredentials: boolean;
} | null;

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");

  try {
    await signIn("credentials", {
      email,
      password: String(formData.get("password") ?? ""),
      redirectTo: safeCallbackPath(formData.get("callbackUrl")),
    });
    return null;
  } catch (error) {
    // Udane logowanie też rzuca wyjątek: tak działa `redirect` w Next.js.
    if (!(error instanceof AuthError)) throw error;

    if (error.type === "CredentialsSignin") {
      return {
        error: "Nieprawidłowy e-mail lub hasło.",
        email,
        invalidCredentials: true,
      };
    }

    console.error(error);
    return {
      error: "Nie udało się zalogować. Spróbuj ponownie.",
      email,
      invalidCredentials: false,
    };
  }
}
