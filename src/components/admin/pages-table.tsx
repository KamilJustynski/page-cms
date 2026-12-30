"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "cn";
import { ArrowDownIcon, ArrowUpIcon, GripVerticalIcon } from "lucide-react";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { useMessage } from "@/hooks/use-message";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import { pageSchema, type Status } from "@/lib/validation/page";
import { DeletePageButton } from "./delete-page-button";
import { StatusBadge } from "./page-status";

type PageRow = {
  id: string;
  title: string;
  slug: string;
  status: Status;
  hasSubpage: boolean;
  empty: boolean;
  updatedAt: string;
  updatedLabel: string;
};

type RowProps = {
  siteId: string;
  page: PageRow;
  sortable: boolean;
  index: number;
  count: number;
  onMove: (offset: -1 | 1) => void;
};

function Row({ siteId, page, sortable, index, count, onMove }: RowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: page.id,
    disabled: !sortable,
    attributes: { roleDescription: "element do przenoszenia" },
  });

  return (
    <tr
      ref={setNodeRef}
      style={{
        // Wiersz przesuwa się tylko w pionie.
        transform: CSS.Translate.toString(transform && { ...transform, x: 0 }),
        transition,
      }}
      className={cn(
        "relative border-t hover:bg-muted has-focus-visible:bg-muted",
        isDragging && "z-10 bg-muted shadow-md",
      )}
    >
      {sortable && (
        <td className="w-0 pl-2">
          {/* `relative` wynosi przyciski nad link całego wiersza. */}
          <div className="relative flex items-center">
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={`Zmień kolejność: ${page.title}, ${index + 1} z ${count}`}
              className="flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <GripVerticalIcon aria-hidden="true" className="size-4" />
            </button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Przesuń w górę: ${page.title}`}
              disabled={index === 0}
              focusableWhenDisabled
              onClick={() => onMove(-1)}
              className="cursor-pointer text-muted-foreground aria-disabled:cursor-default aria-disabled:opacity-40"
            >
              <ArrowUpIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Przesuń w dół: ${page.title}`}
              disabled={index === count - 1}
              focusableWhenDisabled
              onClick={() => onMove(1)}
              className="cursor-pointer text-muted-foreground aria-disabled:cursor-default aria-disabled:opacity-40"
            >
              <ArrowDownIcon />
            </Button>
          </div>
        </td>
      )}
      <td className="min-w-48 px-4 py-3 font-medium wrap-anywhere">
        {/* `after` rozciąga link na cały wiersz. */}
        <Link
          href={`/admin/sites/${siteId}/pages/${page.id}`}
          className="after:absolute after:inset-0"
        >
          {page.title}
        </Link>
        {page.empty && (
          <span className="block text-[0.8125rem] font-normal text-muted-foreground">
            Bez bloków, więc nie widać jej na stronie
          </span>
        )}
      </td>
      <td className="min-w-40 px-4 py-3 wrap-anywhere text-muted-foreground">
        /{page.slug}
        {page.hasSubpage && (
          <span className="block text-[0.8125rem]">Osobna podstrona</span>
        )}
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={page.status} />
      </td>
      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
        <time dateTime={page.updatedAt}>{page.updatedLabel}</time>
      </td>
      <td className="px-2">
        <div className="relative flex">
          <DeletePageButton
            siteId={siteId}
            id={page.id}
            title={page.title}
            inTable
          />
        </div>
      </td>
    </tr>
  );
}

type Props = {
  siteId: string;
  pages: PageRow[];
  // Wyłączone przy filtrach, bo wtedy widać tylko część sekcji.
  sortable: boolean;
};

export function PagesTable({ siteId, pages, sortable }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useMessage();
  const [refreshing, startRefresh] = useTransition();
  // Kolejność widoczna od upuszczenia, aż dojdą dane pobrane po zapisie.
  const [moved, setMoved] = useState<string[] | null>(null);
  const order = saving || refreshing ? moved : null;
  const latest = useRef<string[]>([]);
  const running = useRef(false);

  const place = (id: string) => {
    const index = order?.indexOf(id) ?? -1;
    return index < 0 ? Infinity : index;
  };
  const rows = order
    ? pages.toSorted((a, b) =>
        place(a.id) === place(b.id) ? 0 : place(a.id) - place(b.id),
      )
    : pages;

  async function move(id: string, overId: string) {
    const ids = rows.map((page) => page.id);
    const from = ids.indexOf(id);
    const to = ids.indexOf(overId);
    if (from < 0 || to < 0 || from === to) return;

    latest.current = arrayMove(ids, from, to);
    setMoved(latest.current);
    setMessage({ text: "", error: false });

    // Trwający zapis sam wyśle nowszą kolejność.
    if (running.current) return;
    running.current = true;
    setSaving(true);

    let sent: string[];
    let result;
    do {
      sent = latest.current;
      result = await apiRequest(
        z.array(pageSchema),
        `/api/v1/sites/${siteId}/pages`,
        "PATCH",
        { pageIds: sent },
      );
    } while (result.ok && sent !== latest.current);

    running.current = false;
    setSaving(false);
    if (result.ok) {
      setMessage({ text: "Zapisano kolejność.", error: false });
    } else {
      setMoved(null);
      setMessage({
        text:
          result.problem?.code === "PAGE_ORDER_MISMATCH"
            ? "Lista sekcji zmieniła się w innym oknie. Spróbuj ponownie."
            : generalErrorMessage(
                result.problem,
                "Ta witryna nie istnieje albo nie masz już do niej dostępu.",
              ),
        error: true,
      });
    }
    startRefresh(() => router.refresh());
  }

  const sensors = useSensors(
    // Małe przesunięcie odróżnia przeciąganie od zwykłego kliknięcia.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const position = (id: UniqueIdentifier) =>
    `${rows.findIndex((page) => page.id === id) + 1} z ${rows.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Podniesiono sekcję ${position(active.id)}.`,
    onDragOver: ({ over }) =>
      over ? `Sekcja jest na miejscu ${position(over.id)}.` : undefined,
    onDragEnd: ({ over }) =>
      over
        ? `Upuszczono sekcję na miejscu ${position(over.id)}.`
        : "Upuszczono sekcję.",
    onDragCancel: () => "Anulowano przenoszenie.",
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-5 flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
        <p>
          {sortable
            ? "Kolejność na liście to kolejność na stronie."
            : "Aby zmienić kolejność, wyczyść filtry."}
        </p>
        {/* Stale obecny, bo czytnik ekranu ogłasza tylko zmiany w środku. */}
        <p role="status" className={cn(message.error && "text-destructive")}>
          {message.text}
        </p>
      </div>
      {/* Stałe `id`, bo automatyczne różni się na serwerze i w przeglądarce. */}
      <DndContext
        id="pages-table"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (over) void move(String(active.id), String(over.id));
        }}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              "Naciśnij spację, aby podnieść sekcję. Przesuwaj ją strzałkami, spacją upuść, a klawiszem Escape anuluj.",
          },
        }}
      >
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                {sortable && (
                  <th scope="col" className="relative w-0">
                    <span className="sr-only">Kolejność</span>
                  </th>
                )}
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Tytuł
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Adres
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Zmieniono
                </th>
                <th scope="col" className="relative w-0">
                  <span className="sr-only">Usuwanie</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <SortableContext
                items={rows.map((page) => page.id)}
                strategy={verticalListSortingStrategy}
              >
                {rows.map((page, index) => (
                  <Row
                    key={page.id}
                    siteId={siteId}
                    page={page}
                    sortable={sortable}
                    index={index}
                    count={rows.length}
                    onMove={(offset) => {
                      const target = rows[index + offset];
                      if (target) void move(page.id, target.id);
                    }}
                  />
                ))}
              </SortableContext>
            </tbody>
          </table>
        </div>
      </DndContext>
    </div>
  );
}
