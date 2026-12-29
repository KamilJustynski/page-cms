import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

// Atrybuty kontrolki powiązanej z polem o tym samym `id`.
export function fieldProps(id: string, error: string | undefined) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

type Props = {
  id: string;
  label: string;
  note?: string;
  error?: string;
  children: ReactNode;
};

export function BlockField({ id, label, note, error, children }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-3">
        <Label
          id={`${id}-label`}
          htmlFor={id}
          // Samo `htmlFor` nie działa na pole edytora tekstu, które jest divem.
          onClick={() => document.getElementById(id)?.focus()}
        >
          {label}
        </Label>
        {note && (
          <span className="text-[0.8125rem] text-muted-foreground">{note}</span>
        )}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
