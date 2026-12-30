import { useState } from "react";
import { Link, useLocation } from "react-router";
import * as m from "motion/react-m";

import { unfold } from "../../animations/popups";
import { stamp } from "../../animations/presses";
import { toSlug } from "../../utils/events";
import { toDate } from "../../utils/dates";
import { adminColumns, bookingButton, bookingColumns } from "../../utils/styles";
import { bookingStatuses, ticketBadges } from "../../data/statcheck";

import useAnimated from "../../hooks/useAnimated";

import EventPicture from "../events/EventPicture";
import Popups from "../ui/Popups";
import Receipt from "./Receipt";

export default function BookingCard({ booking, children, admin = false }) {
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const [first] = useState(booking.status);
  const { label, color } = bookingStatuses[booking.status] ?? bookingStatuses.PENDING;
  const { color: ticketColor, icon: TicketIcon } = ticketBadges[booking.ticketName] ?? ticketBadges.STANDARD;
  const { pathname } = useLocation();
  const animated = useAnimated("popups");
  const pressed = useAnimated("presses");
  const status = <m.span key={booking.status} {...pressed(booking.status === first ? {} : stamp)} className="inline-block">{label}</m.span>;

  return (
    <>
      <div className={`overflow-hidden rounded-xl outlined ${admin ? "bg-zinc-900" : "bg-zinc-800"}`}>
        <div className={`hidden items-center gap-3 px-5 py-4 md:grid ${admin ? `${adminColumns} text-sm` : `${bookingColumns} gap-4 px-6`}`}>
          {admin && (
            <p className="truncate" title={booking.userEmail || booking.userName}>
              {booking.userName || booking.userEmail || "—"}
            </p>
          )}
          <h3 className={`truncate ${admin ? "text-base text-center" : "text-lg"} font-bold`}>{booking.eventTitle}</h3>
          <p className="text-center font-bold">{booking.quantity}</p>
          <p className={`text-center ${admin ? "text-xs" : "text-sm"} ${color}`}>{status}</p>
          <p className="truncate text-center font-bold" title={booking.bookingReference}>
            {booking.bookingReference || "—"}
          </p>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="w-full rounded-md bg-yellow-500 text-white py-2 text-xs font-bold transition duration-200 cursor-pointer hover:brightness-50"
          >
            {open ? "COLLAPSE" : "VIEW DETAILS"}
          </button>
        </div>
        <div className="p-4 md:hidden">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-lg leading-tight font-bold">{booking.eventTitle}</h3>
              {admin && <p className="mt-1 text-sm text-gray-300">{booking.userName || booking.userEmail}</p>}
            </div>
            <p className={`shrink-0 pt-0.5 text-right text-sm ${color}`}>{status}</p>
          </div>
          <div className="mt-3 flex justify-between gap-4 text-sm">
            <div>
              <p className="text-gray-400">Tickets</p>
              <p className="font-bold">{booking.quantity}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-400">Reference ID</p>
              <p className="font-bold">{booking.bookingReference || "—"}</p>
            </div>
          </div>
          <button type="button" onClick={() => setOpen(!open)} className={`${bookingButton} mt-4 bg-yellow-500 text-white`}>
            {open ? "COLLAPSE" : "VIEW DETAILS"}
          </button>
        </div>
        <Popups>
          {open && (
            <m.div {...animated(unfold)} className="overflow-hidden">
              <div className={`border-t ${admin ? "border-zinc-600" : "border-zinc-700"}`}>
                <div className="flex flex-col gap-6 px-4 pt-5 pb-6 md:px-6 lg:flex-row lg:items-stretch">
                  <EventPicture
                    eventId={booking.eventId}
                    alt={booking.eventTitle}
                    className="h-56 w-full rounded-md object-cover lg:w-72 lg:shrink-0"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
                      <p>Event Date:</p>
                      <p>{booking.eventDateTime ? toDate(booking.eventDateTime, "long") : "—"}</p>
                      <p>Event Venue:</p>
                      <p>{booking.eventLocation || "—"}</p>
                      <p>Booking Date:</p>
                      <p className={booking.bookingDate ? "" : `${bookingStatuses.PENDING.color} italic`}>
                        {booking.bookingDate ? toDate(booking.bookingDate, "long") : "Set after payment"}
                      </p>
                      {booking.ticketName && (
                        <>
                          <p>Ticket Type:</p>
                          <p className={`flex w-fit items-center gap-2 rounded-md px-3 py-0.5 ${ticketColor} font-bold`}>
                            <TicketIcon size={18} />
                            {booking.ticketName}
                          </p>
                        </>
                      )}
                      <p>Ticket Price:</p>
                      <p>₱{(Number(booking.totalAmount || 0) / Math.max(Number(booking.quantity || 0), 1)).toFixed(2)}</p>
                      <p>Number of Tickets:</p>
                      <p>{booking.quantity}</p>
                      <div className="col-span-2 border-t border-gray-500" />
                      <p>Total Price:</p>
                      <p>₱{Number(booking.totalAmount || 0).toFixed(2)}</p>
                    </div>
                    <div className="flex w-full flex-col justify-center gap-2 md:w-60 md:shrink-0">
                      {children}
                      {["PAID", "COMPLETED"].includes(booking.status) && (
                        <button type="button" onClick={() => setReceipt(true)} className={`${bookingButton} bg-cyan-500 text-white`}>
                          RECEIPT
                        </button>
                      )}
                      {!booking.cartItemId && (
                        <Link
                          to={`${admin ? "/edit-event" : "/events"}/${toSlug(booking.eventTitle)}`}
                          state={{ from: pathname, eventId: booking.eventId }}
                          className={`${bookingButton} bg-green-500 text-white hover:brightness-50`}
                        >
                          VIEW DETAILS
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </m.div>
          )}
        </Popups>
      </div>
      <Popups>
        {receipt && <Receipt bookingId={booking.bookingId} onClose={() => setReceipt(false)} />}
      </Popups>
    </>
  );
}