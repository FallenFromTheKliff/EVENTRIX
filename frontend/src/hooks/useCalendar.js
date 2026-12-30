import { useState } from "react";

import { months } from "../data/details";
import { dateTaken, startsWithin, toIso, today } from "../utils/dates";

const next = { days: "months", months: "years", years: "days" };

export default function useCalendar({ value, days, max, takenDates }) {
  const [date, setDate] = useState(value);
  const [view, setView] = useState("days");
  const [shown, setShown] = useState(() => new Date(`${value || today()}T00:00`));
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const firstYear = year - year % 12;

  const show = (newYear, newMonth, newView) => {
    setShown(new Date(newYear, newMonth, 1));
    setView(newView);
  };

  return {
    date,
    view,
    heading: { days: `${months[month].label} ${year}`, months: String(year), years: `${firstYear} to ${firstYear + 11}` }[view],
    widen: () => setView(next[view]),
    move: (step) => show(year + (view === "years" ? step * 12 : view === "months" ? step : 0), month + (view === "days" ? step : 0), view),
    cells: Array.from({ length: 42 }, (_, i) => {
      const iso = toIso(year, month, i - new Date(year, month, 1).getDay() + 1);
      const outside = Number(iso.slice(5, 7)) !== month + 1;
      const taken = !outside && dateTaken(iso, takenDates);

      return {
        iso,
        taken,
        disabled: outside || taken || (days !== undefined && startsWithin(iso, "", days)) || (max !== undefined && iso > max),
        pick: () => setDate(iso)
      };
    }),
    tiles: view === "years"
      ? Array.from({ length: 12 }, (_, i) => ({ label: firstYear + i, active: firstYear + i === year, pick: () => show(firstYear + i, month, "months") }))
      : months.map(({ label }, i) => ({ label: label.slice(0, 3), active: i === month, pick: () => show(year, i, "days") }))
  };
}