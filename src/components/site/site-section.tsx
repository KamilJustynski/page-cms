import type { ReactNode } from "react";
import Link from "next/link";
import type {
  PublicBlock,
  PublicSection,
} from "@/lib/repositories/public-site";
import { sanitizeRichText } from "@/lib/rich-text";

type HeadingLevel = 1 | 2;

function Heading({
  level,
  id,
  large,
  children,
}: {
  level: HeadingLevel;
  id?: string;
  large: boolean;
  children: ReactNode;
}) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={large ? "heading-1" : "heading-2"}>
      {children}
    </Tag>
  );
}

type HeroBlock = Extract<PublicBlock, { type: "hero" }>;

function Hero({
  data,
  lead,
  heading,
  more,
}: {
  data: HeroBlock["data"];
  lead: boolean;
  heading: ReactNode;
  more: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-16 gap-y-12 lg:gap-x-24">
      <div className="flex min-w-0 flex-[1_1_20rem] flex-col items-start gap-7">
        {heading}
        <p className="max-w-[46ch] text-xl/8 text-pretty wrap-break-word whitespace-pre-line text-muted">
          {data.text}
        </p>
        {more}
      </div>
      {data.image && (
        <div
          className={
            lead
              ? "min-w-0 flex-[1_1_20rem]"
              : // Dalsze zdjęcia stoją po lewej, żeby układ się nie powtarzał.
                "min-w-0 flex-[1_1_20rem] lg:-order-1"
          }
        >
          {/* Adres zdjęcia może prowadzić do dowolnego serwera, a `next/image`
              przyjmuje tylko serwery znane z konfiguracji. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.image}
            alt=""
            loading={lead ? "eager" : "lazy"}
            fetchPriority={lead ? "high" : undefined}
            className={
              lead
                ? "h-[clamp(25rem,47vw,40rem)] w-full rounded-lead-photo object-cover"
                : "aspect-square w-full rounded-photo object-cover"
            }
          />
        </div>
      )}
    </div>
  );
}

type Props = {
  section: PublicSection;
  // Pierwsza na stronie: większy nagłówek i zdjęcie w wybranym kształcie.
  lead: boolean;
  headingLevel: HeadingLevel;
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
  const blocks = firstBlockOnly ? section.blocks.slice(0, 1) : section.blocks;
  const headingId = `_tytul_${section.slug}`;
  // Zdjęcie z tekstem ma własny tytuł. W pozostałych sekcjach tytuł stoi
  // po lewej, a treść po prawej.
  const titled = blocks[0]?.type !== "hero";
  const largeHeading = headingLevel === 1;

  const more = moreHref && (
    <Link
      href={moreHref}
      className="inline-flex min-h-13 items-center rounded-button bg-accent px-7.5 font-medium text-on-accent underline-offset-4 hover:underline"
    >
      Zobacz więcej
      <span className="sr-only">: {section.title}</span>
    </Link>
  );

  return (
    <section
      id={section.slug}
      aria-labelledby={headingId}
      className="wrap flex scroll-mt-8 flex-col gap-16 first-of-type:pt-[clamp(1rem,2.5vw,2.25rem)]"
    >
      {blocks.map((block, index) => {
        const first = index === 0;

        if (block.type === "hero") {
          return (
            <Hero
              key={block.id}
              data={block.data}
              lead={lead && first}
              heading={
                <Heading
                  level={first ? headingLevel : 2}
                  id={first ? headingId : undefined}
                  large={first && largeHeading}
                >
                  {block.data.title}
                </Heading>
              }
              more={first && more}
            />
          );
        }

        const text = (
          <div
            className="rich-text"
            dangerouslySetInnerHTML={{
              __html: sanitizeRichText(block.data.html, headingLevel === 2),
            }}
          />
        );
        if (!titled) {
          return (
            <div key={block.id} className="max-w-[70ch]">
              {text}
            </div>
          );
        }
        return (
          <div
            key={block.id}
            className="grid gap-x-24 gap-y-8 lg:grid-cols-[1fr_2fr]"
          >
            {first && (
              <div className="min-w-0">
                <Heading level={headingLevel} id={headingId} large={false}>
                  {section.title}
                </Heading>
              </div>
            )}
            <div className="flex max-w-[70ch] min-w-0 flex-col items-start gap-8 lg:col-start-2">
              {text}
              {first && more}
            </div>
          </div>
        );
      })}
    </section>
  );
}
