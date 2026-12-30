import type { ReactNode } from "react";
import { cn } from "cn";

type Option<Value extends string> = {
  value: Value;
  label: string;
  // Schemat układu, żeby wybierać oczami, a nie po nazwie.
  thumbnail: ReactNode;
};

type Props<Value extends string> = {
  name: string;
  legend: string;
  hint?: string;
  options: Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

export function LayoutPicker<Value extends string>({
  name,
  legend,
  hint,
  options,
  value,
  onChange,
}: Props<Value>) {
  return (
    <fieldset
      className="min-w-0"
      aria-describedby={hint ? `${name}-hint` : undefined}
    >
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div
        className={cn(
          "grid gap-2",
          options.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
        )}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer flex-col gap-1.5 rounded-lg border p-2 text-center text-[0.8125rem]/4.5 hover:bg-muted has-checked:border-primary-ink has-checked:ring-1 has-checked:ring-primary-ink has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.thumbnail}
            {option.label}
          </label>
        ))}
      </div>
      {hint && (
        <p id={`${name}-hint`} className="mt-2 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </fieldset>
  );
}
