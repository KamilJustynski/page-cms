"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDownIcon, MonitorIcon, SmartphoneIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type {
  FromPreview,
  PreviewSection,
  ToPreview,
} from "@/lib/section-preview";

// Szerokość strony w podglądzie. W węższym panelu strona jest pomniejszana.
const devices = [
  { id: "desktop", label: "Komputer", icon: MonitorIcon, width: 1280 },
  { id: "phone", label: "Telefon", icon: SmartphoneIcon, width: 390 },
] as const;

type Props = {
  src: string;
  section: PreviewSection;
  selectedId: string | null;
  hasSubpage: boolean;
  onSelect: (id: string) => void;
};

export function SectionPreview({
  src,
  section,
  selectedId,
  hasSubpage,
  onSelect,
}: Props) {
  const [open, setOpen] = useState(true);
  const [device, setDevice] = useState<(typeof devices)[number]>(devices[0]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const frameRef = useRef<HTMLIFrameElement>(null);
  const latest = useRef<ToPreview>(null);

  const post = useCallback(() => {
    frameRef.current?.contentWindow?.postMessage(
      latest.current,
      window.location.origin,
    );
  }, []);

  useEffect(() => {
    latest.current = { type: "section", section, selectedId };
    post();
  }, [post, section, selectedId]);

  useEffect(() => {
    function receive({ origin, source, data }: MessageEvent<FromPreview>) {
      if (origin !== window.location.origin) return;
      if (source !== frameRef.current?.contentWindow) return;
      // Ramka mogła się wczytać już po wysłaniu treści.
      if (data?.type === "ready") post();
      if (data?.type === "select") onSelect(data.id);
    }

    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [post, onSelect]);

  const measure = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize(entry.contentRect);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Na szerokim ekranie strona komputerowa wypełnia cały panel, jak w przeglądarce.
  const width =
    device.id === "desktop" ? Math.max(device.width, size.width) : device.width;
  const scale = Math.min(1, size.width / width);

  return (
    <section
      aria-labelledby="preview-heading"
      data-open={open}
      className="preview-dock flex flex-col border-t bg-background"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-2">
        <h2 id="preview-heading">
          <Button
            variant="ghost"
            aria-expanded={open}
            aria-controls="preview"
            onClick={() => setOpen(!open)}
            className="-ml-2.5 cursor-pointer text-[0.9375rem] font-semibold"
          >
            <ChevronDownIcon className={cn(!open && "-rotate-90")} />
            Podgląd
          </Button>
        </h2>
        {open && (
          <>
            <p className="text-sm text-muted-foreground">
              {hasSubpage
                ? "To widok podstrony. Na stronie głównej jest tylko pierwszy blok."
                : "Zmienia się podczas pisania. Kliknij blok, żeby go edytować."}
            </p>
            <div
              role="group"
              aria-label="Rozmiar podglądu"
              className="ml-auto flex gap-1"
            >
              {devices.map((option) => (
                <Button
                  key={option.id}
                  variant="ghost"
                  aria-pressed={option.id === device.id}
                  onClick={() => setDevice(option)}
                  className="cursor-pointer aria-pressed:bg-sidebar-accent"
                >
                  <option.icon />
                  {option.label}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
      {open && (
        <div
          id="preview"
          ref={measure}
          className="h-[40vh] min-h-64 overflow-hidden border-t bg-muted"
        >
          {size.width > 0 && (
            <iframe
              ref={frameRef}
              src={src}
              title="Podgląd sekcji"
              className="mx-auto block border-0 bg-white"
              style={{
                width,
                height: size.height / scale,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                // Pomniejszona ramka nadal zajmuje pełną szerokość.
                marginInline: scale < 1 ? 0 : undefined,
              }}
            />
          )}
        </div>
      )}
    </section>
  );
}
