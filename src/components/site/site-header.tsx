"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  homeHref: string;
  name: string;
  logo: string | null;
  links: { href: string; label: string }[];
};

export function SiteHeader({ homeHref, name, logo, links }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  return (
    <header
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        close();
        // Link z fokusem znika razem z menu.
        buttonRef.current?.focus();
      }}
      className="wrap flex flex-wrap items-center justify-between gap-x-9 py-5"
    >
      <Link
        href={homeHref}
        onClick={close}
        className="flex min-h-12 max-w-[70%] min-w-0 items-center"
      >
        {logo ? (
          <Image
            src={`/media/${logo}`}
            alt={name}
            width={200}
            height={48}
            unoptimized
            loading="eager"
            className="h-12 w-auto max-w-full object-contain object-left"
          />
        ) : (
          <span className="heading-3 min-w-0">{name}</span>
        )}
      </Link>
      {links.length > 0 && (
        <>
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="_menu"
            onClick={() => setOpen(!open)}
            className="min-h-11 cursor-pointer lg:hidden"
          >
            {open ? "Zamknij" : "Menu"}
          </button>
          <nav
            id="_menu"
            aria-label="Menu główne"
            className={
              open
                ? "w-full pt-3 lg:w-auto lg:pt-0"
                : "hidden lg:block lg:min-w-0"
            }
          >
            <ul className="flex flex-col lg:flex-row lg:flex-wrap lg:justify-end lg:gap-x-9">
              {links.map(({ href, label }) => (
                <li key={href} className="min-w-0">
                  <Link
                    href={href}
                    onClick={close}
                    className="flex min-h-11 items-center underline-offset-4 wrap-anywhere hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
