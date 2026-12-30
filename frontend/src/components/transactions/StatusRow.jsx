import * as m from "motion/react-m";

import { highlight } from "../../animations/transitions";
import { bookingStatuses } from "../../data/statcheck";
import { statusOrder } from "../../utils/tables";

import useAnimated from "../../hooks/useAnimated";

export default function StatusRow({ active, counts, onPick }) {
  const animated = useAnimated("transitions");
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);

  return (
    <div className="flex flex-wrap gap-2">
      {[{ value: "", label: "All", count: total }, ...statusOrder.map((value) => ({ value, label: bookingStatuses[value].label, count: counts.get(value) ?? 0 }))].map(({ value, label, count }) => (
        <button
          key={value}
          type="button"
          onClick={() => onPick(value)}
          className={`relative isolate flex min-h-11 items-center gap-2 bg-zinc-900 text-sm ${value === active ? "text-white" : ""} font-bold rounded-md px-3 cursor-pointer transition duration-200 hover:brightness-75 active:scale-95 sm:min-h-10 light:ring-1 light:ring-inset light:ring-zinc-600`}
        >
          {value === active && <m.span {...animated(highlight("status", active))} className="absolute inset-0 -z-10 bg-cyan-500 rounded-md" />}
          {label}
          <span className={`rounded-sm px-1.5 text-xs leading-5 tabular-nums ${value === active ? "bg-white/25" : "bg-zinc-700"}`}>{count}</span>
        </button>
      ))}
    </div>
  )
}