import { IconChevronRight } from "@tabler/icons-react";

import { toDate, toTime } from "../../utils/dates";

const colors = { USER: "bg-zinc-700", ADMIN: "bg-zinc-800 outlined" };
const timeStyle = "text-lg font-bold whitespace-nowrap @md:text-2xl";

export default function Schedule({ role, dateTime, doorsOpen, showTime, children }) {
  const [weekday = "Day", monthDay = "", year = ""] = dateTime ? toDate(dateTime).split(", ") : [];

  return (
    <div className="@container">
      <div className={`flex ${colors[role]} overflow-hidden rounded-xl`}>
        <div className="flex w-28 shrink-0 flex-col items-center justify-center bg-cyan-500 text-white uppercase p-4 @md:w-36">
          <p className="font-bold">{weekday.slice(0, 3)}</p>
          <p className="text-6xl leading-none font-bold">{monthDay.split(" ")[1] ?? "--"}</p>
          <p className="mt-1 text-sm font-bold">{monthDay.slice(0, 3)} {year}</p>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-3 border-l-2 border-dashed border-zinc-600 p-4 @md:p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-400">Doors Open</p>
              <p className={timeStyle}>{toTime(doorsOpen)}</p>
            </div>
            <div className="hidden flex-1 items-center text-cyan-400 @sm:flex">
              <span className="h-0.5 flex-1 bg-cyan-500" />
              <IconChevronRight size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-400">Show Time</p>
              <p className={timeStyle}>{toTime(showTime)}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-gray-300">{children}</div>
        </div>
      </div>
    </div>
  )
}