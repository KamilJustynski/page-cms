"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { arrayMove } from "@dnd-kit/sortable";
import { PlusIcon } from "lucide-react";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SectionTitleLayout } from "@/generated/prisma/enums";
import { MESSAGE_VISIBLE_MS, useMessage } from "@/hooks/use-message";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import type { PublicBlock } from "@/lib/repositories/public-site";
import { PHOTO_MAX_BYTES } from "@/lib/image";
import {
  blockSchema,
  heroDataSchema,
  type BlockType,
  type CreateBlockInput,
} from "@/lib/validation/block";
import { pageSchema } from "@/lib/validation/page";
import { photoSchema } from "@/lib/validation/site";
import { ConfirmDeleteButton } from "../confirm-delete-button";
import { LayoutPicker } from "../layout-picker";
import { titleThumbnails } from "../layout-thumbnails";
import { useUnsavedChanges } from "../navigation-guard";
import { BlockList, type BlockItem } from "./block-list";
import {
  blockTypeNames,
  definitionOf,
  toUpdate,
  validateBlock,
  type FieldErrors,
} from "./block-types";
import { SectionPreview } from "./section-preview";

const uploadErrors: Partial<Record<string, string>> = {
  FILE_TOO_LARGE: "Zdjęcie jest za duże. Może mieć najwyżej 10 MB.",
  UNSUPPORTED_FILE:
    "Nie udało się odczytać zdjęcia. Wybierz PNG, JPG lub WebP, do 64 megapikseli.",
  NOT_FOUND: "Ta witryna nie istnieje albo nie masz już do niej dostępu.",
};
const BLOCK_NOT_FOUND = "Ten blok już nie istnieje. Odśwież stronę.";

const titleLayouts = [
  { value: "beside", label: "Obok treści", thumbnail: titleThumbnails.beside },
  { value: "above", label: "Nad treścią", thumbnail: titleThumbnails.above },
  { value: "hidden", label: "Ukryty", thumbnail: titleThumbnails.hidden },
] as const;

// Podgląd działa też w trakcie pisania, więc puste pola dostają treść zastępczą.
function toPreviewBlock({ key, content }: BlockItem): PublicBlock {
  if (content.type === "richText") {
    const html = content.data.html || "<p>Treść bloku</p>";
    return { id: key, type: "richText", data: { html } };
  }
  const { title, text, image } = content.data;
  return {
    id: key,
    type: "hero",
    data: {
      ...content.data,
      title: title || "Tytuł bloku",
      text: text || "Tekst bloku",
      image: heroDataSchema.shape.image.safeParse(image).data,
    },
  };
}

type Props = {
  siteId: string;
  page: {
    id: string;
    slug: string;
    title: string;
    titleLayout: SectionTitleLayout;
    hasSubpage: boolean;
    // Pierwsza na stronie głównej, więc jej tło jest wyższe.
    lead: boolean;
  };
  initialBlocks: (CreateBlockInput & { id: string })[];
};

export function BlockEditor({ siteId, page, initialBlocks }: Props) {
  const router = useRouter();
  const pageUrl = `/api/v1/pages/${page.id}`;
  const blocksUrl = `${pageUrl}/blocks`;

  const [items, setItems] = useState<BlockItem[]>(() =>
    initialBlocks.map(({ id, ...content }) => ({
      key: id,
      id,
      content,
      dirty: false,
      saving: false,
      uploading: false,
      uploadError: "",
      notice: null,
    })),
  );
  const [selectedKey, setSelectedKey] = useState(items[0]?.key ?? null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [orderMessage, setOrderMessage] = useMessage();
  const [titleLayout, setTitleLayout] = useState(page.titleLayout);
  const [titleMessage, setTitleMessage] = useMessage();

  // Odpowiedź z API przychodzi po czasie, więc potrzebuje aktualnej listy,
  // a nie tej z chwili kliknięcia.
  const latest = useRef(items);
  // Zapisy idą po kolei: starsza kolejność nie może nadpisać nowszej.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const savedTitleLayout = useRef(page.titleLayout);
  const latestTitleLayout = useRef(page.titleLayout);
  const savedOrder = useRef(initialBlocks.map(({ id }) => id));
  const headingRef = useRef<HTMLHeadingElement>(null);

  const selected = items.find((item) => item.key === selectedKey);
  useUnsavedChanges(items.some((item) => item.dirty || item.uploading));

  const previewSection = useMemo(
    () => ({
      slug: page.slug,
      title: page.title,
      titleLayout,
      blocks: items.map(toPreviewBlock),
      lead: page.lead || page.hasSubpage,
    }),
    [page, titleLayout, items],
  );

  function update(next: BlockItem[]) {
    latest.current = next;
    setItems(next);
  }

  function updateItem(key: string, changes: Partial<BlockItem>) {
    update(
      latest.current.map((item) =>
        item.key === key ? { ...item, ...changes } : item,
      ),
    );
  }

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = queue.current.then(task);
    queue.current = result.catch(() => {});
    return result;
  }

  function select(key: string | null) {
    setSelectedKey(key);
    setErrors({});
    setOrderMessage({ text: "", error: false });
  }

  function add(type: BlockType) {
    const key = crypto.randomUUID();
    const content = {
      type,
      data: definitionOf(type).empty,
    } as CreateBlockInput;

    update([
      ...latest.current,
      {
        key,
        id: null,
        content,
        dirty: true,
        saving: false,
        uploading: false,
        uploadError: "",
        notice: null,
      },
    ]);
    select(key);
  }

  function change(
    key: string,
    next:
      | CreateBlockInput["data"]
      | ((current: CreateBlockInput["data"]) => CreateBlockInput["data"]),
  ) {
    const content = latest.current.find((item) => item.key === key)?.content;
    // Blok mógł zniknąć, zanim wgrało się zdjęcie.
    if (!content) return;
    const data = typeof next === "function" ? next(content.data) : next;
    updateItem(key, {
      content: { type: content.type, data } as CreateBlockInput,
      uploadError: "",
      dirty: true,
      notice: null,
    });
  }

  async function uploadPhoto(key: string, file: File) {
    if (file.size > PHOTO_MAX_BYTES) {
      updateItem(key, { uploadError: uploadErrors.FILE_TOO_LARGE });
      return;
    }

    updateItem(key, { uploading: true, uploadError: "", notice: null });
    const result = await apiRequest(
      photoSchema,
      `/api/v1/sites/${siteId}/photos`,
      "POST",
      file,
    );
    updateItem(key, { uploading: false });

    if (result.ok) {
      const { url } = result.data;
      change(key, (current) => ({ ...current, image: url }));
      return;
    }
    updateItem(key, {
      uploadError:
        uploadErrors[result.problem?.code ?? ""] ??
        generalErrorMessage(result.problem),
    });
  }

  async function save(event: FormEvent, item: BlockItem) {
    event.preventDefault();
    // Bez zdjęcia, które właśnie się wgrywa, blok zapisałby się niepełny.
    if (item.saving || item.uploading) return;
    setErrors({});
    updateItem(item.key, { notice: null });

    const valid = validateBlock(item.content);
    if (!valid.ok) {
      setErrors(valid.errors);
      const field = Object.keys(valid.errors)[0];
      document.getElementById(`block-${field}`)?.focus();
      return;
    }

    updateItem(item.key, { saving: true });
    const result = await enqueue(async () => {
      if (item.id !== null) {
        return apiRequest(
          blockSchema,
          `${blocksUrl}/${item.id}`,
          "PATCH",
          toUpdate(valid.content),
        );
      }

      const created = await apiRequest(
        blockSchema,
        blocksUrl,
        "POST",
        valid.content,
      );
      // Jeszcze w kolejce, żeby następna zmiana kolejności znała nowe `id`.
      if (created.ok) {
        markCreated(item.key, created.data.id);
      }
      return created;
    });

    if (!result.ok) {
      const text = generalErrorMessage(
        result.problem,
        item.id === null ? undefined : BLOCK_NOT_FOUND,
      );
      updateItem(item.key, { saving: false, notice: { text, error: true } });
      return;
    }

    const { type, data } = result.data;
    // Pisanie w trakcie zapisu zostaje i dalej czeka na zapisanie.
    const current = latest.current.find(({ key }) => key === item.key);
    const unchanged = current?.content === item.content;

    const notice = { text: "Zapisano.", error: false };

    updateItem(item.key, {
      saving: false,
      ...(unchanged && {
        content: { type, data } as CreateBlockInput,
        dirty: false,
        notice,
      }),
    });
    setTimeout(() => {
      // Nowszy komunikat ma własny czas.
      const latestItem = latest.current.find(({ key }) => key === item.key);
      if (latestItem?.notice === notice) updateItem(item.key, { notice: null });
    }, MESSAGE_VISIBLE_MS);
    router.refresh();
  }

  // API dopisuje blok na końcu strony, więc w edytorze też trafia za
  // zapisane, a przed pozostałe nowe.
  function markCreated(key: string, id: string) {
    const item = latest.current.find((other) => other.key === key);
    if (!item) return;

    const rest = latest.current.filter((other) => other.key !== key);
    const lastSaved = rest.findLastIndex((other) => other.id !== null);

    savedOrder.current = [...savedOrder.current, id];
    update(rest.toSpliced(lastSaved + 1, 0, { ...item, id }));
  }

  function removeItem({ key, id }: BlockItem) {
    const index = latest.current.findIndex((other) => other.key === key);
    const rest = latest.current.filter((other) => other.key !== key);

    savedOrder.current = savedOrder.current.filter((other) => other !== id);
    update(rest);
    select((rest[index] ?? rest.at(-1))?.key ?? null);
    headingRef.current?.focus();
  }

  async function remove(key: string): Promise<string | null> {
    return enqueue(async () => {
      // Czytane dopiero w kolejce: trwający pierwszy zapis mógł już nadać `id`.
      const item = latest.current.find((other) => other.key === key);
      if (!item) return null;
      if (item.id === null) {
        removeItem(item);
        return null;
      }

      const result = await apiRequest(
        z.undefined(),
        `${blocksUrl}/${item.id}`,
        "DELETE",
      );
      // 404 znaczy, że bloku już nie ma, więc cel jest osiągnięty.
      if (!result.ok && result.problem?.code !== "NOT_FOUND") {
        return generalErrorMessage(result.problem);
      }

      removeItem(item);
      router.refresh();
      return null;
    });
  }

  async function move(key: string, overKey: string) {
    const from = latest.current.findIndex((item) => item.key === key);
    const to = latest.current.findIndex((item) => item.key === overKey);
    if (from < 0 || to < 0) return;

    update(arrayMove(latest.current, from, to));
    setOrderMessage({ text: "", error: false });

    await enqueue(async () => {
      // Kolejność czytana dopiero teraz, więc szybkie ruchy łączą się w jeden.
      const blockIds = latest.current.flatMap(({ id }) => id ?? []);
      if (blockIds.join() === savedOrder.current.join()) return;

      const result = await apiRequest(
        z.array(blockSchema),
        blocksUrl,
        "PATCH",
        { blockIds },
      );

      if (result.ok) {
        savedOrder.current = blockIds;
        setOrderMessage({ text: "Zapisano kolejność.", error: false });
        router.refresh();
        return;
      }

      const position = (item: BlockItem) =>
        item.id === null ? Infinity : savedOrder.current.indexOf(item.id);
      update(
        latest.current.toSorted((a, b) =>
          position(a) === position(b) ? 0 : position(a) - position(b),
        ),
      );
      setOrderMessage({
        text:
          result.problem?.code === "BLOCK_ORDER_MISMATCH"
            ? "Bloki zmieniły się w innym oknie. Odśwież stronę."
            : generalErrorMessage(result.problem),
        error: true,
      });
    });
  }

  async function changeTitleLayout(next: SectionTitleLayout) {
    latestTitleLayout.current = next;
    setTitleLayout(next);
    setTitleMessage({ text: "", error: false });

    await enqueue(async () => {
      // Zapisujemy tylko ostatni wybór, więc starszy błąd go nie cofnie.
      if (latestTitleLayout.current !== next) return;
      if (savedTitleLayout.current === next) return;

      const result = await apiRequest(pageSchema, pageUrl, "PATCH", {
        titleLayout: next,
      });
      if (result.ok) {
        savedTitleLayout.current = next;
        setTitleMessage({ text: "Zapisano.", error: false });
        router.refresh();
        return;
      }
      if (latestTitleLayout.current !== next) return;
      latestTitleLayout.current = savedTitleLayout.current;
      setTitleLayout(savedTitleLayout.current);
      setTitleMessage({
        text: generalErrorMessage(result.problem),
        error: true,
      });
    });
  }

  const definition = selected && definitionOf(selected.content.type);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-wrap">
        <section
          aria-labelledby="blocks-heading"
          className="flex max-w-full min-w-0 flex-[1_1_22rem] flex-col gap-3 border-r bg-background px-4 pt-4.5 pb-6 lg:max-w-100"
        >
          <div className="flex items-center justify-between gap-3 pl-2">
            <h2
              id="blocks-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-[0.9375rem] font-semibold outline-none"
            >
              Bloki sekcji
            </h2>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline" size="lg" />}
              >
                <PlusIcon />
                Dodaj blok
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                {blockTypeNames.map((type) => {
                  const { label, thumbnail } = definitionOf(type);
                  return (
                    <DropdownMenuItem key={type} onClick={() => add(type)}>
                      <span className="w-16 shrink-0">{thumbnail}</span>
                      {label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {items.length > 0 ? (
            <BlockList
              items={items}
              selectedKey={selectedKey}
              onSelect={select}
              onMove={move}
            />
          ) : (
            <p className="px-2 text-sm text-muted-foreground">
              Ta sekcja nie ma jeszcze bloków.
            </p>
          )}

          <p
            role="status"
            className={
              orderMessage.error
                ? "px-2 text-sm text-destructive"
                : "px-2 text-sm text-muted-foreground"
            }
          >
            {orderMessage.text}
          </p>

          <div className="flex flex-col gap-2 border-t px-2 pt-4">
            <LayoutPicker
              name="title-layout"
              legend={`Tytuł sekcji „${page.title}”`}
              hint={
                titleLayout === "hidden"
                  ? "Tytuł zostanie tylko w menu. Zapisuje się od razu."
                  : "Zapisuje się od razu."
              }
              options={[...titleLayouts]}
              value={titleLayout}
              onChange={changeTitleLayout}
            />
            <p
              role="status"
              className={
                titleMessage.error
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {titleMessage.text}
            </p>
          </div>
        </section>

        <div className="min-w-0 flex-[999_1_25rem] p-6">
          {selected && definition ? (
            <form
              key={selected.key}
              onSubmit={(event) => save(event, selected)}
              noValidate
              aria-labelledby="block-heading"
              className="mx-auto flex w-full max-w-240 flex-col gap-5 rounded-lg border bg-card px-6 pt-4.5 pb-6"
            >
              <div className="flex min-h-9 items-center justify-between gap-3">
                <h2
                  id="block-heading"
                  className="text-[0.9375rem] font-semibold"
                >
                  {definition.label}
                </h2>
                <ConfirmDeleteButton
                  label="Usuń blok"
                  title={`Usunąć blok „${definition.label}”?`}
                  description="Blok zniknie z sekcji na stałe. Tej operacji nie można cofnąć."
                  onConfirm={() => remove(selected.key)}
                />
              </div>

              {selected.notice?.error && (
                <p
                  role="alert"
                  className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive"
                >
                  {selected.notice.text}
                </p>
              )}

              <definition.Form
                photoUpload={{
                  pending: selected.uploading,
                  error: selected.uploadError,
                  start: (file) => uploadPhoto(selected.key, file),
                }}
                data={selected.content.data}
                errors={errors}
                onChange={(data) => change(selected.key, data)}
              />

              <div className="flex flex-wrap items-center gap-3 border-t pt-4">
                <Button
                  type="submit"
                  size="lg"
                  disabled={selected.saving || selected.uploading}
                  focusableWhenDisabled
                  className="aria-disabled:opacity-50"
                >
                  {selected.saving ? "Zapisywanie…" : "Zapisz blok"}
                </Button>
                <span role="status" className="text-sm text-muted-foreground">
                  {selected.notice && !selected.notice.error
                    ? selected.notice.text
                    : selected.uploading
                      ? "Wgrywanie zdjęcia…"
                      : selected.dirty && "Niezapisane zmiany"}
                </span>
              </div>
            </form>
          ) : (
            <p className="mx-auto max-w-240 rounded-lg border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
              Dodaj pierwszy blok przyciskiem „Dodaj blok”.
            </p>
          )}
        </div>
      </div>
      <SectionPreview
        src={`/admin/sites/${siteId}/pages/${page.id}/preview`}
        section={previewSection}
        selectedId={selectedKey}
        hasSubpage={page.hasSubpage}
        onSelect={select}
      />
    </div>
  );
}
