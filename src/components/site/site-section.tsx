import type { ReactNode } from "react";
import Link from "next/link";
import type {
  PublicBlock,
  PublicSection,
} from "@/lib/repositories/public-site";
import { sanitizeRichText } from "@/lib/rich-text";
import type { HeroData } from "@/lib/validation/block";

type HeadingLevel = 1 | 2 | 3;

function Heading({
  level,
  id,
  className,
  children,
}: {
  level: HeadingLevel;
  id?: string;
  className: string;
  children: ReactNode;
}) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={className}>
      {children}
    </Tag>
  );
}

const heroLayouts: Record<
  HeroData["layout"],
  { heading: string; photoSide: string; photo: string }
> = {
  opening: {
    heading: "heading-1",
    photoSide: "",
    photo: "h-[clamp(25rem,47vw,40rem)] rounded-lead-photo",
  },
  photoRight: {
    heading: "heading-2",
    photoSide: "",
    photo: "aspect-square rounded-photo",
  },
  photoLeft: {
    heading: "heading-2",
    photoSide: "lg:-order-1",
    photo: "aspect-square rounded-photo",
  },
};

function Hero({
  data,
  eager,
  headingLevel,
  headingId,
  more,
}: {
  data: HeroData;
  eager: boolean;
  headingLevel: HeadingLevel;
  headingId?: string;
  more: ReactNode;
}) {
  const layout = heroLayouts[data.layout];

  return (
    <div className="flex flex-wrap items-center gap-x-16 gap-y-12 lg:gap-x-24">
      <div className="flex min-w-0 flex-[1_1_20rem] flex-col items-start gap-7">
        <Heading level={headingLevel} id={headingId} className={layout.heading}>
          {data.title}
        </Heading>
        <p className="max-w-[46ch] text-xl/8 text-pretty wrap-break-word whitespace-pre-line text-muted">
          {data.text}
        </p>
        {more}
      </div>
      {data.image && (
        <div className={`min-w-0 flex-[1_1_20rem] ${layout.photoSide}`}>
          {/* Adres zdjęcia może prowadzić do dowolnego serwera, a `next/image`
              przyjmuje tylko serwery znane z konfiguracji. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.image}
            alt=""
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
            className={`w-full object-cover ${layout.photo}`}
          />
        </div>
      )}
    </div>
  );
}

type SectionContent = Pick<
  PublicSection,
  "slug" | "title" | "titleLayout" | "blocks"
>;

// Gdy tytuł sekcji jest ukryty, zastępuje go tytuł bloku na jej początku.
export function blockIsHeading({ titleLayout, blocks }: SectionContent) {
  return titleLayout === "hidden" && blocks[0]?.type === "hero";
}

type Props = {
  section: SectionContent;
  // Pierwsza na stronie, więc jej zdjęcie ma się wczytać od razu.
  lead: boolean;
  headingLevel: 1 | 2;
  firstBlockOnly?: boolean;
  moreHref?: string;
};

export function SiteSection({
  section,
  lead,
  headingLevel,
  firstBlockOnly = false,
  moreHref,
}: Props) {
  const { slug, title, titleLayout } = section;
  const blocks = firstBlockOnly ? section.blocks.slice(0, 1) : section.blocks;
  const headingId = `_tytul_${slug}`;
  const blockHeading = blockIsHeading(section);

  const more = moreHref && (
    <Link
      href={moreHref}
      className="inline-flex min-h-13 items-center rounded-button bg-accent px-7.5 font-medium text-on-accent underline-offset-4 hover:underline"
    >
      Zobacz więcej
      <span className="sr-only">: {title}</span>
    </Link>
  );

  const renderBlock = (block: PublicBlock, index: number) => {
    const first = index === 0;

    if (block.type === "hero") {
      const isHeading = first && blockHeading;
      return (
        <Hero
          data={block.data}
          eager={lead && first}
          headingLevel={
            isHeading ? headingLevel : ((headingLevel + 1) as HeadingLevel)
          }
          headingId={isHeading ? headingId : undefined}
          more={first && more}
        />
      );
    }
    return (
      <div className="flex max-w-[70ch] flex-col items-start gap-8">
        <div
          className="rich-text w-full"
          dangerouslySetInnerHTML={{
            __html: sanitizeRichText(block.data.html, headingLevel === 2),
          }}
        />
        {first && more}
      </div>
    );
  };

  const heading = !blockHeading && (
    <Heading
      level={headingLevel}
      id={headingId}
      className={titleLayout === "hidden" ? "sr-only" : "heading-2 min-w-0"}
    >
      {title}
    </Heading>
  );

  // `data-block`: podgląd w panelu rozpoznaje po tym kliknięty blok.
  const content =
    titleLayout === "beside" ? (
      <div className="flex flex-col gap-16">
        {blocks.map((block, index) =>
          index > 0 && block.type === "hero" ? (
            // Dalsze zdjęcia potrzebują całej szerokości, bo tytuł stoi wyżej.
            <div key={block.id} data-block={block.id}>
              {renderBlock(block, index)}
            </div>
          ) : (
            <div
              key={block.id}
              className="grid gap-x-24 gap-y-8 lg:grid-cols-[1fr_2fr]"
            >
              {index === 0 && heading}
              <div data-block={block.id} className="min-w-0 lg:col-start-2">
                {renderBlock(block, index)}
              </div>
            </div>
          ),
        )}
      </div>
    ) : (
      <div className="flex flex-col gap-10">
        {heading}
        <div className="flex min-w-0 flex-col gap-16">
          {blocks.map((block, index) => (
            <div key={block.id} data-block={block.id}>
              {renderBlock(block, index)}
            </div>
          ))}
        </div>
      </div>
    );

  return (
    <section
      id={slug}
      aria-labelledby={headingId}
      className="wrap scroll-mt-8 first-of-type:pt-[clamp(1rem,2.5vw,2.25rem)]"
    >
      {content}
    </section>
  );
}
