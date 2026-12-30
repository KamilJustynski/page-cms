import type { OpeningHours } from "@/lib/validation/site";

export const weekDays = [
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
  "Niedziela",
];

const formatTime = (time: string) => time.replace(/^0/, "");

// Łączy sąsiednie dni o tych samych godzinach: „Poniedziałek–piątek”.
export function groupOpeningHours(week: OpeningHours) {
  const groups: { first: number; last: number; hours: string }[] = [];

  week.forEach((day, index) => {
    const hours = day
      ? `${formatTime(day.open)}–${formatTime(day.close)}`
      : "nieczynne";
    const previous = groups.at(-1);

    if (previous?.hours === hours) previous.last = index;
    else groups.push({ first: index, last: index, hours });
  });

  return groups.map(({ first, last, hours }) => ({
    days:
      first === last
        ? weekDays[first]
        : `${weekDays[first]}–${weekDays[last]?.toLowerCase()}`,
    hours,
  }));
}
