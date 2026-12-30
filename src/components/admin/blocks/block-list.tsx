"use client";

import type { CSSProperties, Ref } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "cn";
import { ArrowDownIcon, ArrowUpIcon, GripVerticalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CreateBlockInput } from "@/lib/validation/block";
import { definitionOf } from "./block-types";

export type BlockItem = {
  // Stały klucz w edytorze; `id` pojawia się dopiero po zapisie w bazie.
  key: string;
  id: string | null;
  content: CreateBlockInput;
  dirty: boolean;
  saving: boolean;
  uploading: boolean;
  uploadError: string;
  // Wynik ostatniego zapisu. Należy do bloku, bo odpowiedź może przyjść,
  // gdy otwarta jest już inna.
  notice: { text: string; error: boolean } | null;
};

type RowProps = {
  item: BlockItem;
  selected: boolean;
  onSelect: () => void;
};

type SortableRowProps = RowProps & {
  index: number;
  count: number;
  onMove: (offset: -1 | 1) => void;
};

function RowButton({ item, selected, onSelect }: RowProps) {
  const { label, icon: Icon, excerpt } = definitionOf(item.content.type);
  const text = excerpt(item.content.data);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-1.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Icon aria-hidden="true" className="size-4.5 shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="font-medium">
          {label}
          {item.dirty && (
            <span className="font-normal text-muted-foreground">
              {" "}
              · niezapisana
            </span>
          )}
        </span>
        <span className="truncate text-[0.8125rem] text-muted-foreground">
          {text || "Bez treści"}
        </span>
      </span>
    </button>
  );
}

function Row({
  selected,
  children,
  ...props
}: {
  selected: boolean;
  children: React.ReactNode;
  ref?: Ref<HTMLLIElement>;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <li
      {...props}
      className={cn(
        "flex items-center gap-0.5 rounded-lg p-1",
        selected ? "bg-sidebar-accent" : "hover:bg-muted",
        props.className,
      )}
    >
      {children}
    </li>
  );
}

function SortableRow({ index, count, onMove, ...row }: SortableRowProps) {
  const { item, selected } = row;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.key,
    attributes: { roleDescription: "element do przenoszenia" },
  });
  const { label } = definitionOf(item.content.type);

  return (
    <Row
      ref={setNodeRef}
      selected={selected}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? "relative z-10 bg-muted shadow-md" : undefined}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Zmień kolejność: ${label}, ${index + 1} z ${count}`}
        className="flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <GripVerticalIcon aria-hidden="true" className="size-4" />
      </button>
      <RowButton {...row} />
      {selected && (
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Przesuń w górę"
            disabled={index === 0}
            focusableWhenDisabled
            onClick={() => onMove(-1)}
            className="aria-disabled:opacity-40"
          >
            <ArrowUpIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Przesuń w dół"
            disabled={index === count - 1}
            focusableWhenDisabled
            onClick={() => onMove(1)}
            className="aria-disabled:opacity-40"
          >
            <ArrowDownIcon />
          </Button>
        </>
      )}
    </Row>
  );
}

type Props = {
  items: BlockItem[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  // Przenosi blok na miejsce innego.
  onMove: (key: string, overKey: string) => void;
};

export function BlockList({ items, selectedKey, onSelect, onMove }: Props) {
  const sensors = useSensors(
    // Małe przesunięcie odróżnia przeciąganie od zwykłego kliknięcia.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Kolejność w bazie mają tylko zapisane bloki; nowe czekają na końcu.
  const saved = items.filter((item) => item.id !== null);
  const drafts = items.filter((item) => item.id === null);

  const place = (key: UniqueIdentifier) =>
    `${saved.findIndex((item) => item.key === key) + 1} z ${saved.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Podniesiono blok ${place(active.id)}.`,
    onDragOver: ({ over }) =>
      over ? `Blok jest na miejscu ${place(over.id)}.` : undefined,
    onDragEnd: ({ over }) =>
      over
        ? `Upuszczono blok na miejscu ${place(over.id)}.`
        : "Upuszczono blok.",
    onDragCancel: () => "Anulowano przenoszenie.",
  };

  function dragEnd({ active, over }: DragEndEvent) {
    if (over && over.id !== active.id) {
      onMove(String(active.id), String(over.id));
    }
  }

  const rowProps = (item: BlockItem): RowProps => ({
    item,
    selected: item.key === selectedKey,
    onSelect: () => onSelect(item.key),
  });

  return (
    // Stałe `id`, bo automatyczne różni się na serwerze i w przeglądarce.
    <DndContext
      id="block-list"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={dragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            "Naciśnij spację, aby podnieść blok. Przesuwaj go strzałkami, spacją upuść, a klawiszem Escape anuluj.",
        },
      }}
    >
      <ol className="flex flex-col gap-1">
        <SortableContext
          items={saved.map((item) => item.key)}
          strategy={verticalListSortingStrategy}
        >
          {saved.map((item, index) => (
            <SortableRow
              key={item.key}
              {...rowProps(item)}
              index={index}
              count={saved.length}
              onMove={(offset) => {
                const target = saved[index + offset];
                if (target) onMove(item.key, target.key);
              }}
            />
          ))}
        </SortableContext>
        {drafts.map((item) => (
          <Row
            key={item.key}
            selected={item.key === selectedKey}
            className="pl-7.5"
          >
            <RowButton {...rowProps(item)} />
          </Row>
        ))}
      </ol>
    </DndContext>
  );
}
