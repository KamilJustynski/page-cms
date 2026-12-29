import { Input } from "@/components/ui/input";
import type { OpeningHours } from "@/lib/validation/site";

const days = [
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
  "Niedziela",
];
const defaultHours = { open: "09:00", close: "17:00" };

export const closedWeek: OpeningHours = days.map(() => null);

type Props = {
  value: OpeningHours;
  // Komunikaty według numeru dnia.
  errors: Record<number, string>;
  onChange: (value: OpeningHours) => void;
};

export function OpeningHoursField({ value, errors, onChange }: Props) {
  function setDay(index: number, hours: OpeningHours[number]) {
    onChange(value.map((day, i) => (i === index ? hours : day)));
  }

  return (
    <ul className="flex flex-col">
      {days.map((day, index) => {
        const hours = value[index];
        const error = errors[index];
        const errorId = `day-${index}-error`;
        const timeInput = (key: "open" | "close", label: string) => (
          <Input
            id={key === "open" ? `day-${index}` : undefined}
            type="time"
            aria-label={`${day}, ${label}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            value={hours?.[key]}
            onChange={(e) =>
              hours && setDay(index, { ...hours, [key]: e.target.value })
            }
            className="h-9 w-30"
          />
        );

        return (
          <li
            key={day}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-2 first:border-t-0"
          >
            <label className="flex h-9 w-36 items-center gap-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={hours !== null}
                onChange={(e) =>
                  setDay(
                    index,
                    e.target.checked
                      ? // Zwykle kolejny dzień ma te same godziny co poprzedni.
                        (value.slice(0, index).findLast(Boolean) ??
                          defaultHours)
                      : null,
                  )
                }
                className="size-4 accent-primary-ink"
              />
              {day}
            </label>
            {hours ? (
              <div className="flex items-center gap-2">
                {timeInput("open", "godzina otwarcia")}
                <span aria-hidden="true">–</span>
                {timeInput("close", "godzina zamknięcia")}
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">nieczynne</span>
            )}
            {error && (
              <p
                id={errorId}
                role="alert"
                className="w-full text-sm text-destructive"
              >
                {error}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
