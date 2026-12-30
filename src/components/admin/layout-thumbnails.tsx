import type { ReactNode } from "react";
import type { HeroLayout } from "@/lib/validation/block";

function Thumbnail({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 72 44"
      aria-hidden="true"
      className="mx-auto w-full max-w-28 rounded-sm bg-muted fill-foreground/35"
    >
      {children}
    </svg>
  );
}

// Tytuł jest ciemniejszy od tekstu, a zdjęcie ma kolor firmy.
const title = "fill-foreground/80";
const photo = "fill-primary-ink/70";

const lines = (x: number, y: number, width: number, count: number) =>
  Array.from({ length: count }, (_, index) => (
    <rect
      key={index}
      x={x}
      y={y + index * 5}
      width={index === count - 1 ? width * 0.7 : width}
      height={2}
      rx={1}
    />
  ));

export const heroThumbnails: Record<HeroLayout, ReactNode> = {
  opening: (
    <Thumbnail>
      <rect className={title} x={6} y={11} width={27} height={5} rx={1} />
      <rect className={title} x={6} y={19} width={20} height={5} rx={1} />
      {lines(6, 29, 24, 2)}
      <path className={photo} d="M42 39V18a12 12 0 0 1 24 0v21z" />
    </Thumbnail>
  ),
  photoRight: (
    <Thumbnail>
      <rect className={title} x={6} y={13} width={22} height={3.5} rx={1} />
      {lines(6, 21, 26, 3)}
      <rect className={photo} x={42} y={10} width={24} height={24} rx={2} />
    </Thumbnail>
  ),
  photoLeft: (
    <Thumbnail>
      <rect className={photo} x={6} y={10} width={24} height={24} rx={2} />
      <rect className={title} x={40} y={13} width={22} height={3.5} rx={1} />
      {lines(40, 21, 26, 3)}
    </Thumbnail>
  ),
  background: (
    <Thumbnail>
      <rect className={photo} width={72} height={44} />
      <g className="fill-white">
        <rect x={6} y={14} width={30} height={4.5} rx={1} />
        {lines(6, 23, 26, 2)}
      </g>
    </Thumbnail>
  ),
};

export const textThumbnail = (
  <Thumbnail>
    <rect className={title} x={6} y={8} width={26} height={3.5} rx={1} />
    {lines(6, 16, 60, 5)}
  </Thumbnail>
);

export const titleThumbnails = {
  beside: (
    <Thumbnail>
      <rect className={title} x={6} y={8} width={16} height={4} rx={1} />
      {lines(30, 9, 36, 6)}
    </Thumbnail>
  ),
  above: (
    <Thumbnail>
      <rect className={title} x={6} y={7} width={26} height={4} rx={1} />
      {lines(6, 17, 60, 5)}
    </Thumbnail>
  ),
  hidden: <Thumbnail>{lines(6, 9, 60, 6)}</Thumbnail>,
};
