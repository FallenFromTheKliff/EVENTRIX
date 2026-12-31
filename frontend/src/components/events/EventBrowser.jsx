import { Link } from "react-router";
import { IconArrowRight, IconCalendar, IconCategory, IconLogin2, IconSearch, IconTicket } from "@tabler/icons-react";

import { actionStyle, inputStyle } from "../../utils/styles";
import { eventOptions } from "../../utils/filters";

import DroppingDown from "../ui/DroppingDown";
import Reveal from "../ui/Reveal";

const fieldStyle = `${inputStyle} placeholder:text-gray-400`;

export default function EventBrowser({ count, filters, onChange, children }) {
  return (
    <div className="bg-white">
      <title>Events | EVENTRIX</title>
      <section className="relative z-10 flex flex-col items-center gap-10 bg-landing bg-cover bg-center text-white text-center px-6 py-14 lg:px-16">
        <h1>
          <Reveal className="text-2xl sm:text-4xl">Find your next</Reveal>
          <Reveal order={1} className="mt-3 text-5xl sm:text-8xl">EXPERIENCE</Reveal>
        </h1>
        <Reveal order={2} className="flex w-full max-w-275 flex-col gap-3 bg-slate-900 text-left rounded-xl p-4 lg:flex-row">
          <div className="relative flex-1">
            <IconSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400" />
            <input
              name="name"
              type="text"
              placeholder="Search by event name..."
              value={filters.name}
              onChange={onChange}
              className={`${fieldStyle} pl-11`}
            />
          </div>
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <DroppingDown
                value={filters.category}
                options={eventOptions.category}
                all="All Categories"
                icon={<IconCategory size={20} className="text-cyan-400" />}
                className={inputStyle}
                onChange={(value) => onChange({ target: { name: "category", value } })}
              />
            </div>
            <div className="relative flex-1">
              <DroppingDown
                value={filters.date}
                options={eventOptions.date}
                all="All Dates"
                icon={<IconCalendar size={20} className="text-cyan-400" />}
                className={inputStyle}
                onChange={(value) => onChange({ target: { name: "date", value } })}
              />
            </div>
          </div>
        </Reveal>
      </section>
      <section className="px-6 py-12 lg:px-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl">Upcoming Events</h2>
            <div className="mt-4 h-1 w-20 bg-cyan-500" />
          </div>
          <p className="text-lg text-gray-600">{count} event(s)</p>
        </div>
        <div className="flex min-h-100 flex-col [--color-ink:var(--color-gray-900)] [--text-color-gray-400:var(--color-gray-600)]">{children}</div>
        <Reveal className="mt-12 flex flex-col bg-slate-900 overflow-hidden rounded-xl xl:flex-row">
          <div className="flex flex-1 items-center gap-5 p-6 sm:p-8">
            <IconTicket className="size-10 shrink-0 text-cyan-400 lg:size-12" />
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Ready to book?</h2>
              <p className="mt-1 text-gray-300 sm:text-lg">Browsing is open to everyone. Log in once you want tickets.</p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 border-t-2 border-dashed border-zinc-600 p-6 sm:flex-row sm:p-8 xl:border-t-0 xl:border-l-2">
            <Link to="/auth" state={{ mode: "register", from: "/events" }} className={`${actionStyle} w-full bg-yellow-500 text-white whitespace-nowrap`}>
              <IconArrowRight size={20} />
              REGISTER HERE
            </Link>
            <Link to="/auth" state={{ mode: "login", from: "/events" }} className={`${actionStyle} w-full bg-cyan-500 text-white whitespace-nowrap`}>
              <IconLogin2 size={20} />
              LOGIN
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}