import Image from "next/image";
import { SidebarHeader } from "@/components/ui/sidebar";
import type { NavigationSite } from "./navigation";

// Firma, której panel jest otwarty. Poza witryną zostaje nazwa programu.
export function SidebarBrand({ site }: { site?: NavigationSite }) {
  const name = site?.name ?? "Page CMS";

  return (
    <SidebarHeader className="min-h-14 flex-row items-center gap-3 px-5 py-2 group-data-[collapsible=icon]:px-2">
      {site?.logo ? (
        // Białe tło w ciemnym motywie, bo logo jest zwykle na jasną stronę.
        <span className="flex max-w-20 shrink-0 rounded-sm dark:bg-white dark:p-1 group-data-[collapsible=icon]:max-w-full">
          <Image
            src={`/media/${site.logo}`}
            alt=""
            width={80}
            height={32}
            unoptimized
            className="h-8 w-auto max-w-full object-contain dark:h-7"
          />
        </span>
      ) : (
        // Zwinięty pasek nie mieści nazwy.
        <span
          aria-hidden="true"
          className="hidden size-8 place-items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground group-data-[collapsible=icon]:grid"
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="line-clamp-2 min-w-0 text-lg leading-5 font-semibold wrap-anywhere group-data-[collapsible=icon]:sr-only">
        {name}
      </span>
    </SidebarHeader>
  );
}
