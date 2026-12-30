import { useState, useEffect, useRef } from "react";
import * as m from "motion/react-m";
import { IconChevronDown, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

import { backdrop, sheet } from "../../animations/popups";
import { swap, zoom } from "../../animations/transitions";
import { times, weekdays } from "../../data/details";
import { doorsOpenAt, startsWithin, toDate, toTime, today } from "../../utils/dates";
import { buttonStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";
import useCalendar from "../../hooks/useCalendar";

const arrowStyle = "flex size-11 shrink-0 items-center justify-center bg-white/10 rounded-md cursor-pointer transition duration-200 hover:brightness-50 light:bg-zinc-700";
const pickedStyle = "bg-cyan-500 text-white font-bold light:shadow-md light:shadow-cyan-500/50";
const tileStyle = "rounded-md cursor-pointer transition duration-200 disabled:cursor-not-allowed disabled:opacity-40";
const idleStyle = "bg-white/10 text-gray-300 enabled:hover:bg-white/20 light:bg-slate-100 light:enabled:hover:bg-cyan-100";
const takenStyle = "bg-red-500/20 text-red-300 line-through cursor-not-allowed light:bg-[repeating-linear-gradient(135deg,#fee2e2_0_6px,#fecaca_6px_9px)] light:text-red-700";

export default function CalendarModal({ value, time, days, max, takenDates = [], city, onPick, onClose }) {
  const { date, view, heading, widen, move, cells, tiles } = useCalendar({ value, days, max, takenDates });
  const [clock, setClock] = useState(time || "20:00");
  const [shift, setShift] = useState(() => swap(1));
  const list = useRef(null);
  const animated = useAnimated("popups");
  const moved = useAnimated("transitions");
  const timed = time !== undefined;

  useEffect(() => {
    const active = list.current?.querySelector("[data-active=true]");
    active?.parentElement.scrollTo({
      top: active.offsetTop - active.parentElement.clientHeight / 2 + active.clientHeight / 2,
      left: active.offsetLeft - active.parentElement.clientWidth / 2 + active.clientWidth / 2
    });
  }, []);

  const handleMove = (step) => () => {
    setShift(swap(step));
    move(step);
  };
  const handleZoom = (action, deeper) => () => {
    setShift(zoom(deeper));
    action();
  };

  return (
    <m.div
      {...animated(backdrop)}
      onClick={onClose}
      className="fixed inset-0 z-200 flex items-end justify-center bg-black/80 sm:items-center sm:p-6 light:bg-black/50"
    >
      <m.div
        {...animated(sheet)}
        onClick={(e) => e.stopPropagation()}
        className={`grid max-h-dvh w-full bg-slate-900 text-ink overflow-y-auto rounded-t-xl shadow-2xl shadow-black sm:rounded-xl md:grid-cols-[17rem_minmax(0,1fr)] light:shadow-black/30 ${timed ? "max-w-250" : "max-w-200"}`}
      >
        <div className="relative flex items-center justify-between gap-6 bg-linear-to-b from-cyan-500 to-blue-950 text-white p-5 md:flex-col md:items-start md:p-8 light:to-blue-600">
          <div className="absolute inset-0 hidden bg-stage opacity-60 invert light:block" />
          <div className="relative">
            <p className="md:text-xl">{date ? toDate(`${date}T00:00`).split(",")[0] : "Choose a date"}</p>
            <p className="text-5xl leading-none font-bold md:text-8xl">{date ? Number(date.slice(8)) : "--"}</p>
            <p className="mt-2 font-bold md:text-2xl">{date && toDate(`${date}T00:00`, "long").replace(/ \d+,/, "")}</p>
          </div>
          {timed && (
            <div className="relative max-md:text-right">
              <p className="text-sm md:text-lg">Show Time</p>
              <p className="text-3xl font-bold md:text-4xl">{toTime(`${today()}T${clock}`)}</p>
              <p className="mt-1 text-sm md:text-base">Doors open at {toTime(doorsOpenAt(today(), clock))}</p>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-4 p-5 sm:p-8">
          <div ref={list} className={`grid gap-4 overflow-x-clip md:gap-6 ${timed ? "md:grid-cols-[minmax(0,1fr)_8rem]" : ""}`}>
            <div>
              <div className="flex items-center justify-between gap-3">
                <button type="button" title="Previous" onClick={handleMove(-1)} className={arrowStyle}>
                  <IconChevronLeft size={24} />
                </button>
                <button type="button" onClick={handleZoom(widen, view === "years")} className="flex min-h-11 items-center gap-2 text-xl font-bold px-3 cursor-pointer transition duration-200 hover:brightness-50">
                  {heading}
                  <IconChevronDown size={20} className="text-cyan-400" />
                </button>
                <button type="button" title="Next" onClick={handleMove(1)} className={arrowStyle}>
                  <IconChevronRight size={24} />
                </button>
              </div>
              {view === "days" ? (
                <m.div key={heading} {...moved(shift)}>
                  <div className="grid grid-cols-7 text-center text-sm text-gray-400 mt-4 pb-1">
                    {weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {cells.map(({ iso, taken, disabled, pick }) => (
                      <button
                        key={iso}
                        type="button"
                        title={taken ? `${city} is booked` : undefined}
                        onClick={pick}
                        disabled={disabled}
                        className={`h-11 rounded-md transition duration-200 ${iso === date && !disabled ? pickedStyle : taken ? takenStyle : disabled ? "text-slate-600 cursor-not-allowed light:text-slate-300" : "cursor-pointer hover:bg-white/15 light:hover:bg-cyan-100"} ${iso === today() ? "ring-2 ring-inset ring-yellow-500" : ""}`}
                      >
                        {Number(iso.slice(8))}
                      </button>
                    ))}
                  </div>
                </m.div>
              ) : (
                <m.div key={`${view}-${heading}`} {...moved(shift)} className="grid h-82 grid-cols-3 gap-2 mt-4">
                  {tiles.map(({ label, active, pick }) => (
                    <button key={label} type="button" onClick={handleZoom(pick, true)} className={`${tileStyle} ${active ? pickedStyle : idleStyle}`}>
                      {label}
                    </button>
                  ))}
                </m.div>
              )}
            </div>
            {timed && (
              <div className="relative flex gap-2 overflow-x-auto pb-2 md:h-96 md:flex-col md:overflow-x-hidden md:overflow-y-auto md:pr-2 md:pb-0">
                {[...new Set([...times, clock])].sort().map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    data-active={slot === clock}
                    onClick={() => setClock(slot)}
                    disabled={startsWithin(date, slot, days)}
                    className={`min-h-11 shrink-0 px-3 whitespace-nowrap ${tileStyle} ${slot === clock ? pickedStyle : idleStyle}`}
                  >
                    {toTime(`${today()}T${slot}`)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-300">
            <p className="flex items-center gap-2"><span className="size-3.5 bg-cyan-500 rounded-sm" />Selected</p>
            <p className="flex items-center gap-2"><span className="size-3.5 rounded-sm ring-2 ring-inset ring-yellow-500" />Today</p>
            {city && <p className="flex items-center gap-2"><span className="size-3.5 bg-red-500/40 rounded-sm" />{city} is booked</p>}
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className={`${buttonStyle} bg-gray-600 text-white text-lg`}>CANCEL</button>
            <button
              type="button"
              onClick={() => onPick(date, clock)}
              disabled={!date || (timed && startsWithin(date, clock, days))}
              className={`${buttonStyle} bg-cyan-500 text-white text-lg`}
            >
              SET DATE
            </button>
          </div>
        </div>
      </m.div>
    </m.div>
  )
}