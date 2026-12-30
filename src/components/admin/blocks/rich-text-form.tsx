"use client";

import { useState } from "react";
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  type LucideIcon,
} from "lucide-react";
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RichTextData } from "@/lib/validation/block";
import { BlockField } from "./block-field";
import type { BlockFormProps } from "./block-types";

const FIELD_ID = "block-html";

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    // Dopisuje pusty akapit na końcu, który zostałby w zapisanej treści.
    trailingNode: false,
    underline: false,
    link: {
      openOnClick: false,
      defaultProtocol: "https",
      HTMLAttributes: { target: null, rel: null },
    },
  }),
];

// „example.com" bez protokołu przeglądarka uznałaby za ścieżkę na tej stronie.
// Kropka przed dwukropkiem oznacza domenę z portem, a nie protokół.
function normalizeUrl(value: string): string {
  const url = value.trim();
  return /^([a-z][a-z0-9+-]*:|\/|#)/i.test(url) ? url : `https://${url}`;
}

function ToolbarButton({
  label,
  icon: Icon,
  pressed,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="aria-pressed:bg-sidebar-accent"
    >
      <Icon />
    </Button>
  );
}

function LinkRow({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [url, setUrl] = useState<string>(
    () => editor.getAttributes("link").href ?? "",
  );
  const [error, setError] = useState("");
  const hadLink = editor.isActive("link");

  function apply() {
    if (!url.trim()) return setError("Podaj adres linku.");

    const href = normalizeUrl(url);
    // `insertContent` nie sprawdza adresu, więc trzeba to zrobić wcześniej.
    if (!editor.can().setLink({ href })) {
      return setError("Tego adresu nie można użyć jako linku.");
    }

    const chain = editor.chain().focus().extendMarkRange("link");
    if (editor.state.selection.empty && !hadLink) {
      // Bez zaznaczenia nie ma czego podlinkować, więc wstawiamy sam adres.
      chain
        .insertContent({
          type: "text",
          text: url.trim(),
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();
    } else {
      chain.setLink({ href }).run();
    }
    onClose();
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b p-2">
      <Input
        autoFocus
        aria-label="Adres linku"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "link-error" : undefined}
        placeholder="https://…"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={(e) => {
          // Enter wysłałby cały formularz bloku.
          if (e.key === "Enter") {
            e.preventDefault();
            apply();
          } else if (e.key === "Escape") {
            editor.commands.focus();
            onClose();
          }
        }}
        className="w-auto flex-[1_1_14rem]"
      />
      <Button variant="outline" onClick={apply}>
        Wstaw link
      </Button>
      {hadLink && (
        <Button
          variant="ghost"
          onClick={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            onClose();
          }}
        >
          Usuń link
        </Button>
      )}
      {error && (
        <p
          id="link-error"
          role="alert"
          className="w-full text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      h2: editor.isActive("heading", { level: 2 }),
      h3: editor.isActive("heading", { level: 3 }),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      link: editor.isActive("link"),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <>
      <div
        role="group"
        aria-label="Formatowanie"
        className="flex flex-wrap gap-0.5 border-b p-1"
      >
        <ToolbarButton
          label="Pogrubienie"
          icon={BoldIcon}
          pressed={active.bold}
          onClick={() => run().toggleBold().run()}
        />
        <ToolbarButton
          label="Kursywa"
          icon={ItalicIcon}
          pressed={active.italic}
          onClick={() => run().toggleItalic().run()}
        />
        <ToolbarButton
          label="Duży nagłówek"
          icon={Heading2Icon}
          pressed={active.h2}
          onClick={() => run().toggleHeading({ level: 2 }).run()}
        />
        <ToolbarButton
          label="Mały nagłówek"
          icon={Heading3Icon}
          pressed={active.h3}
          onClick={() => run().toggleHeading({ level: 3 }).run()}
        />
        <ToolbarButton
          label="Lista punktowana"
          icon={ListIcon}
          pressed={active.bulletList}
          onClick={() => run().toggleBulletList().run()}
        />
        <ToolbarButton
          label="Lista numerowana"
          icon={ListOrderedIcon}
          pressed={active.orderedList}
          onClick={() => run().toggleOrderedList().run()}
        />
        <ToolbarButton
          label="Link"
          icon={LinkIcon}
          pressed={active.link}
          onClick={() => setLinkOpen((open) => !open)}
        />
      </div>
      {linkOpen && (
        <LinkRow editor={editor} onClose={() => setLinkOpen(false)} />
      )}
    </>
  );
}

export function RichTextForm({
  data,
  errors,
  onChange,
}: BlockFormProps<RichTextData>) {
  const editor = useEditor({
    extensions,
    content: data.html,
    // Edytor powstaje dopiero w przeglądarce, bo serwer nie ma DOM.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id: FIELD_ID,
        role: "textbox",
        "aria-required": "true",
        "aria-multiline": "true",
        "aria-labelledby": `${FIELD_ID}-label`,
        ...(errors.html && {
          "aria-invalid": "true",
          "aria-describedby": `${FIELD_ID}-error`,
        }),
        class: "rich-text min-h-56 px-3 py-2.5 text-sm outline-none",
      },
    },
    onUpdate: ({ editor }) =>
      onChange({ html: editor.isEmpty ? "" : editor.getHTML() }),
  });

  return (
    <BlockField id={FIELD_ID} label="Treść" error={errors.html}>
      <div
        data-invalid={errors.html ? true : undefined}
        className="overflow-hidden rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 data-invalid:border-destructive dark:bg-input/30"
      >
        {editor && <Toolbar editor={editor} />}
        {/* Długi tekst przewija się w środku i nie spycha podglądu. */}
        <EditorContent editor={editor} className="max-h-80 overflow-y-auto" />
      </div>
    </BlockField>
  );
}
