import type { ReactNode } from "react";

type Props = { id: string; title: string; hint?: string; children: ReactNode };

export function SettingsSection({ id, title, hint, children }: Props) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 rounded-lg border bg-card p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
