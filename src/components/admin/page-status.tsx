import { cn } from "cn";
import type { Status } from "@/lib/validation/page";

export const statusLabels: Record<Status, string> = {
  draft: "Szkic",
  published: "Opublikowana",
  archived: "Archiwum",
};

export const statusOptions = Object.entries(statusLabels) as [Status, string][];

const styles: Record<Status, string> = {
  draft: "border-border",
  published: "border-transparent bg-success text-success-foreground",
  archived: "border-transparent text-muted-foreground",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-block rounded-sm border px-2 py-px text-[0.8125rem] whitespace-nowrap",
        styles[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}
