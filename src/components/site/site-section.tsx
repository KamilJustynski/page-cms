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
  Exclude<HeroData["layout"], "background">,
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
  lead,
  headingLevel,
  headingId,
  more,
}: {
  data: HeroData;
  // Pierwszy na stronie, więc jego zdjęcie ma się wczytać od razu.
  lead: boolean;
  headingLevel: HeadingLevel;
  headingId?: string;
  more: ReactNode;
}) {
  // Adres zdjęcia może prowadzić do dowolnego serwera, a `next/image`
  // przyjmuje tylko serwery znane z konfiguracji.
  const photo = (className: string) =>
    data.image && (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={data.image}
        alt=""
        loading={lead ? "eager" : "lazy"}
        fetchPriority={lead ? "high" : undefined}
        className={`w-full object-cover ${className}`}
      />
    );

  if (data.layout === "background") {
    return (
      <div
        // Sięga krawędzi okna, choć sekcja ma ograniczoną szerokość.
        // Podgląd w panelu rysuje po tym atrybucie ramkę na całym zdjęciu.
        data-full-width
        className={`relative mx-[calc(50%-50cqw)] flex w-[100cqw] items-center py-16 ${
          lead
            ? "min-h-[clamp(28rem,50vw,44rem)]"
            : "min-h-[clamp(22rem,36vw,32rem)]"
        } ${data.image ? "bg-ink text-white [&_:focus-visible]:outline-white" : "bg-accent text-on-accent [&_:focus-visible]:outline-on-accent"}`}
      >
        {photo("absolute inset-0 h-full")}
        {data.image && (
          // Biały tekst ma być czytelny także na jasnym zdjęciu.
          <div className="absolute inset-0 bg-black/60 lg:bg-transparent lg:bg-linear-to-r lg:from-black/70 lg:via-black/60 lg:via-65% lg:to-black/20" />
        )}
        <div className="wrap relative">
          <div className="flex max-w-2xl flex-col items-start gap-7">
            <Heading
              level={headingLevel}
              id={headingId}
              className={lead ? "heading-1 max-w-full" : "heading-2 max-w-full"}
            >
              {data.title}
            </Heading>
            <p className="max-w-[46ch] text-xl/8 text-pretty wrap-break-word whitespace-pre-line">
              {data.text}
            </p>
            {more}
          </div>
        </div>
      </div>
    );
  }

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
          {photo(layout.photo)}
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

  const [opening] = blocks;
  const startsWithBackground =
    opening?.type === "hero" && opening.data.layout === "background";
  // Kolor firmy mógłby zniknąć na zdjęciu albo na tle w tym samym kolorze.
  const moreColors = startsWithBackground
    ? "bg-ground text-ink"
    : "bg-accent text-on-accent";

  const more = moreHref && (
    <Link
      href={moreHref}
      className={`inline-flex min-h-13 items-center rounded-button px-7.5 font-medium underline-offset-4 hover:underline ${moreColors}`}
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
          lead={lead && first}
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
    // Tło zajmuje całą szerokość, więc tytuł mieści się tylko nad nim.
    titleLayout === "beside" && !startsWithBackground ? (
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
      className={`wrap scroll-mt-8 ${
        // Tło na początku strony styka się z nagłówkiem.
        startsWithBackground && blockHeading
          ? ""
          : "first-of-type:pt-[clamp(1rem,2.5vw,2.25rem)]"
      }`}
    >
      {content}
    </section>
  );
}
