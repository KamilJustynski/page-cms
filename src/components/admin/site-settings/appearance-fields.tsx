import { CheckIcon } from "lucide-react";
import { SiteColor, SiteShape } from "@/generated/prisma/enums";
import { siteColors, siteShapes } from "@/lib/site-theme";

const optionClass =
  "relative flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm hover:bg-muted has-checked:border-primary-ink has-checked:ring-1 has-checked:ring-primary-ink has-focus-visible:ring-3 has-focus-visible:ring-ring/50";

type Props = {
  color: SiteColor;
  shape: SiteShape;
  onChange: (changes: { color?: SiteColor; shape?: SiteShape }) => void;
};

export function AppearanceFields({ color, shape, onChange }: Props) {
  const { accent } = siteColors[color];

  return (
    <>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Kolor</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.values(SiteColor).map((value) => (
            <label key={value} className={optionClass}>
              <input
                type="radio"
                name="color"
                value={value}
                checked={value === color}
                onChange={() => onChange({ color: value })}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="size-6 shrink-0 rounded-full border border-foreground/15"
                style={{ background: siteColors[value].accent }}
              />
              {siteColors[value].label}
              <CheckIcon
                aria-hidden="true"
                className="invisible ml-auto size-4 text-primary-ink peer-checked:visible"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Kształt zdjęć</legend>
        <p className="mb-1 text-sm text-muted-foreground">
          Razem z kształtem zmienia się czcionka nagłówków i odcień tła.
        </p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-2">
          {Object.values(SiteShape).map((value) => {
            const { label, description, background, radius } =
              siteShapes[value];

            return (
              <label key={value} className={optionClass}>
                <input
                  type="radio"
                  name="shape"
                  value={value}
                  checked={value === shape}
                  onChange={() => onChange({ shape: value })}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="grid h-20 w-16 shrink-0 place-items-center rounded-md border"
                  style={{ background }}
                >
                  <span
                    className="h-14 w-10"
                    style={{ background: accent, borderRadius: radius }}
                  />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-medium">{label}</span>
                  <span className="text-muted-foreground">{description}</span>
                </span>
                <CheckIcon
                  aria-hidden="true"
                  className="invisible ml-auto size-4 shrink-0 text-primary-ink peer-checked:visible"
                />
              </label>
            );
          })}
        </div>
      </fieldset>
    </>
  );
}
