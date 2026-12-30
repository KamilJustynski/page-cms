"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { FromPreview, ToPreview } from "@/lib/section-preview";
import { SiteSection } from "./site-section";

function send(message: FromPreview) {
  window.parent.postMessage(message, window.location.origin);
}

export function LivePreview() {
  const [state, setState] = useState<ToPreview | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedId = state?.selectedId ?? null;
  const ready = state !== null;

  useEffect(() => {
    function receive({ origin, source, data }: MessageEvent<ToPreview>) {
      // Treść przyjmujemy tylko od edytora, w którym jest ta ramka.
      if (origin !== window.location.origin || source !== window.parent) return;
      if (data?.type === "section") setState(data);
    }

    window.addEventListener("message", receive);
    send({ type: "ready" });
    return () => window.removeEventListener("message", receive);
  }, []);

  // Pokazuje edytowany blok. `scrollIntoView` przewinęłoby też cały panel.
  useEffect(() => {
    if (!ready || !selectedId) return;
    const block = rootRef.current?.querySelector(
      `[data-block="${CSS.escape(selectedId)}"]`,
    );
    if (!block) return;
    const top = block.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, top - 40) });
  }, [ready, selectedId]);

  function click(event: MouseEvent) {
    // Linki w podglądzie wyprowadziłyby ramkę poza sekcję.
    event.preventDefault();
    const block = (event.target as Element).closest<HTMLElement>(
      "[data-block]",
    );
    if (block?.dataset.block) send({ type: "select", id: block.dataset.block });
  }

  if (!state) return null;

  return (
    <main
      ref={rootRef}
      onClickCapture={click}
      className="py-6 [&_[data-block]]:cursor-pointer [&_[data-block]]:outline-offset-8 [&_[data-block]:hover]:outline-2 [&_[data-block]:hover]:outline-line"
    >
      {selectedId && (
        <style>{`[data-block="${CSS.escape(selectedId)}"]{outline:2px dashed var(--accent)!important}`}</style>
      )}
      {state.section.blocks.length > 0 ? (
        <SiteSection
          section={state.section}
          lead={state.section.lead}
          headingLevel={2}
        />
      ) : (
        <p className="wrap py-10 text-lg text-muted">
          Tu zobaczysz sekcję, gdy dodasz pierwszy blok.
        </p>
      )}
    </main>
  );
}
