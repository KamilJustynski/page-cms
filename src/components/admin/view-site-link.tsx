import { ExternalLinkIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

// Nowa karta, żeby nie stracić niezapisanych zmian w panelu.
export function ViewSiteLink({ slug }: { slug: string }) {
  return (
    <a
      href={`/${slug}`}
      target="_blank"
      className={buttonVariants({ variant: "outline", size: "lg" })}
    >
      <ExternalLinkIcon aria-hidden="true" />
      Zobacz stronę
      <span className="sr-only"> (nowa karta)</span>
    </a>
  );
}
