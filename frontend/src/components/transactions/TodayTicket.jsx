import { Link } from "react-router";
import * as m from "motion/react-m";
import { IconCheck, IconMapPin, IconTag } from "@tabler/icons-react";

import { tear, tilt } from "../../animations/presses";
import { ticketBadges } from "../../data/statcheck";
import { doorsOpenAt, isUpcoming, toTime } from "../../utils/dates";
import { toSlug } from "../../utils/events";
import { actionStyle, tagStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";

import Placeholder from "../../assets/images/EVENTRIX-Placeholder.webp";

export default function TodayTicket({ booking, onAttend }) {
  const { color, icon: TicketIcon } = ticketBadges[booking.ticketName];
  const animated = useAnimated("presses");
  const start = booking.eventShowTime ?? booking.eventDateTime;

  return (
    <div {...animated(tilt)}>
      <m.div {...animated(tear(booking.status === "COMPLETED"))} className="flex flex-col overflow-hidden rounded-xl outlined transition-transform duration-200 [--cut:calc(100%-270px)] [--low:300px] max-md:notch-y md:flex-row md:notch-x">
        <img
          src={booking.eventImageUrl || Placeholder}
          alt={booking.eventTitle}
          className="h-48 w-full object-cover md:h-auto md:w-60 xl:w-110"
        />
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-8 bg-zinc-800 p-5 sm:p-8">
          <div className="space-y-3">
            {booking.eventCategory && <p className={tagStyle}><IconTag size={18} />{booking.eventCategory}</p>}
            <h3 className="text-3xl font-bold xl:text-4xl">{booking.eventTitle}</h3>
            <p className="flex items-center gap-2 text-lg text-gray-300">
              <IconMapPin size={20} className="text-cyan-400" />
              {booking.eventLocation}
            </p>
          </div>
          <div className="flex gap-10 md:max-xl:gap-6">
            <div>
              <p className="text-sm text-gray-400">Doors Open</p>
              <p className="text-2xl font-bold whitespace-nowrap xl:text-3xl">{toTime(doorsOpenAt(start.slice(0, 10), start.slice(11, 16)))}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Show Time</p>
              <p className="text-2xl font-bold whitespace-nowrap xl:text-3xl">{toTime(start)}</p>
            </div>
          </div>
        </div>
        <div className="flex h-(--low) shrink-0 flex-col justify-between gap-4 bg-zinc-800 mt-(--tear) border-t-2 border-dashed border-zinc-600 p-5 sm:px-8 md:mt-0 md:ml-(--tear) md:h-auto md:w-67.5 md:border-t-0 md:border-l-2 md:p-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
            <div>
              <p className="text-sm text-gray-400">Ticket</p>
              <p className={`mt-1 flex w-fit items-center gap-2 rounded-md px-3 py-0.5 font-bold ${color}`}>
                <TicketIcon size={20} />
                {booking.ticketName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Quantity</p>
              <p className="text-xl font-bold">{booking.quantity}</p>
            </div>
            <div className="max-md:col-span-2">
              <p className="text-sm text-gray-400">Reference ID</p>
              <p className="font-bold">{booking.bookingReference}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to={`/events/${toSlug(booking.eventTitle)}`}
              state={{ from: "/home", eventId: booking.eventId }}
              className={`${actionStyle} bg-cyan-500 text-white`}
            >
              VIEW DETAILS
            </Link>
            {booking.status === "PAID" && (
              <button type="button" onClick={onAttend} disabled={isUpcoming(start)} className={`${actionStyle} bg-green-500 text-white`}>
                <IconCheck size={20} />
                I ATTENDED
              </button>
            )}
          </div>
        </div>
      </m.div>
    </div>
  )
}