import { useState, useEffect } from "react";
import { Link } from "react-router";
import { IconArrowRight, IconBulb, IconTicket } from "@tabler/icons-react";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../store/pick";
import { useTransactions } from "../store/useTransactions";

import { weekdays } from "../data/details";
import { toSlug } from "../utils/events";
import { isSameDay, thisWeek, toDate, toTime } from "../utils/dates";
import { actionStyle, emptyStyle, messageStyle, titleStyle } from "../utils/styles";

import useLoadingText from "../hooks/useLoadingText";
import useMessage from "../hooks/useMessage";
import useSuggestions from "../hooks/useSuggestions";

import Loading from "../components/ui/Loading";
import Reveal from "../components/ui/Reveal";
import ConfirmModal from "../components/ui/ConfirmModal";
import Popups from "../components/ui/Popups";
import TodayTicket from "../components/transactions/TodayTicket";

import Placeholder from "../assets/images/EVENTRIX-Placeholder.webp";

const { refreshBookings, completeBooking } = useTransactions.getState();
const startOf = ({ eventShowTime, eventDateTime }) => eventShowTime ?? eventDateTime;

export default function Home() {
  const { bookings, bookingsLoading, bookingsError } = useTransactions(useShallow(pick("bookings")));
  const { suggestions, loading: suggesting } = useSuggestions(bookings);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const [attending, setAttending] = useState(null);

  const now = new Date();
  const week = thisWeek();
  const active = bookings.filter(({ status }) => ["PAID", "COMPLETED"].includes(status));
  const todays = active.filter((booking) => isSameDay(startOf(booking), now));
  const later = active
    .filter((booking) => new Date(startOf(booking)) > now && !isSameDay(startOf(booking), now) && week.some((day) => isSameDay(startOf(booking), day)))
    .sort((a, b) => new Date(startOf(a)) - new Date(startOf(b)));

  useEffect(() => {
    refreshBookings();
  }, []);

  const handleAttend = () => runner(async () => {
    try {
      await completeBooking(attending);
      succeed("Thanks for coming! You can now write a Review.");
    } catch (error) {
      fail("Failed to complete the booking!", error);
    } finally {
      setAttending(null);
    }
  });

  return (
    <div className="flex flex-1 flex-col gap-12">
      <title>Home | EVENTRIX</title>
      <section>
        <div className="flex flex-wrap items-end gap-x-4">
          <h2 className={`relative ${titleStyle}`}>
            <Reveal variant="type">Today's Booking(s)</Reveal>
          </h2>
          <p className="text-gray-300 max-md:order-2 max-md:w-full max-md:pt-3 md:ml-auto md:pb-3">{toDate(now)}</p>
          <div className="order-1 h-1 w-full bg-zinc-900 light:bg-zinc-600" />
        </div>
        <Reveal className="mt-6 flex gap-1.5 sm:gap-3">
          {week.map((day) => (
            <div
              key={day}
              className={`flex flex-1 flex-col items-center gap-1 rounded-md py-3 ${isSameDay(day, now) ? "bg-cyan-500 text-white" : "bg-zinc-800 light:ring-1 light:ring-inset light:ring-zinc-600"}`}
            >
              <span className="text-xs sm:text-sm">{weekdays[day.getDay()]}</span>
              <span className="text-xl font-bold sm:text-2xl">{day.getDate()}</span>
              <span className={`size-2 rounded-full ${active.some((booking) => isSameDay(startOf(booking), day)) ? isSameDay(day, now) ? "bg-white" : "bg-cyan-400" : isSameDay(day, now) ? "bg-white/30" : "bg-zinc-700"}`} />
            </div>
          ))}
        </Reveal>
        <div className="mt-6 flex flex-col gap-6">
          {bookingsLoading && !bookings.length ? (
            <Loading>bookings</Loading>
          ) : bookingsError ? (
            <p className={messageStyle}>{bookingsError}</p>
          ) : todays.length ? (
            todays.map((booking) => (
              <Reveal key={booking.bookingId}>
                <TodayTicket booking={booking} onAttend={() => setAttending(booking.bookingId)} />
              </Reveal>
            ))
          ) : (
            <Reveal className="flex flex-col items-center gap-4 bg-zinc-800 text-center rounded-xl outlined px-5 py-12">
              <IconTicket size={64} className="text-cyan-400" />
              <p className="text-xl font-bold">Nothing booked for today</p>
              <Link to="/events" className={`${actionStyle} bg-cyan-500 text-white`}>BROWSE EVENTS</Link>
            </Reveal>
          )}
        </div>
      </section>
      <div className="grid gap-x-8 gap-y-12 xl:grid-cols-3">
        <section className="flex flex-col xl:col-span-2">
          <div className="flex items-end justify-between border-b-4 border-zinc-900">
            <h2 className={titleStyle}>
              <Reveal variant="type">Event Suggestions</Reveal>
            </h2>
            <Link to="/events" className="flex min-h-11 items-center gap-2 font-bold text-cyan-400 transition duration-200 hover:brightness-50">
              BROWSE
              <IconArrowRight size={20} />
            </Link>
          </div>
          {suggestions.length ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {suggestions.map((event, i) => (
                <Reveal key={event.eventId} order={i} className="h-full">
                  <div className="flex h-full bg-zinc-800 overflow-hidden rounded-xl outlined">
                    <img src={event.thumbnailUrl || Placeholder} alt={event.title} className="w-28 object-cover md:w-36 2xl:w-52" />
                    <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 md:p-5">
                      <p className="flex items-center gap-2 text-sm text-gray-300">
                        <IconBulb size={18} className="shrink-0 text-cyan-400" />
                        {event.reason}
                      </p>
                      <h3 className="text-xl leading-tight font-bold">{event.title}</h3>
                      <p className="text-sm text-gray-300">
                        {toDate(event.dateTime, "long")}
                        <br />
                        {event.location}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-3">
                        <p className="font-semibold text-cyan-400">₱{event.price}</p>
                        <Link to={`/events/${toSlug(event.title)}`} state={{ eventId: event.eventId }} className={`${actionStyle} bg-cyan-500 text-white py-2!`}>
                          VIEW
                        </Link>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className={emptyStyle}>{suggesting ? "Looking for events..." : "There are no new events to suggest yet..."}</p>
          )}
        </section>
        <section className="flex flex-col">
          <div className="flex border-b-4 border-zinc-900">
            <h2 className={titleStyle}>
              <Reveal variant="type">Later This Week</Reveal>
            </h2>
          </div>
          <Reveal className="mt-6 flex flex-1 flex-col gap-5 bg-zinc-800 rounded-xl outlined p-5 sm:p-6">
            {later.map((booking) => (
              <div key={booking.bookingId} className="flex gap-4">
                <div className="flex h-20 w-18 shrink-0 flex-col items-center justify-center bg-cyan-500 text-white rounded-md">
                  <span className="text-sm">{weekdays[new Date(startOf(booking)).getDay()]}</span>
                  <span className="text-3xl font-bold">{new Date(startOf(booking)).getDate()}</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl leading-tight font-bold">{booking.eventTitle}</h3>
                  <p className="mt-2 text-sm text-gray-300">
                    {toTime(startOf(booking))}, {booking.eventLocation}
                    <br />
                    {booking.quantity} {booking.ticketName} ticket(s)
                  </p>
                </div>
              </div>
            ))}
            {!later.length && <p className={emptyStyle}>Nothing else booked this week...</p>}
            <Link to="/bookings" className={`${actionStyle} mt-auto bg-yellow-500 text-white`}>
              <IconTicket size={20} />
              MY BOOKINGS
            </Link>
          </Reveal>
        </section>
      </div>
      <Popups>
        {attending && (
          <ConfirmModal
            message="Did you attend?"
            description="This marks your booking as Completed, so you can review and comment on the event."
            confirmText={texter("I ATTENDED", "SAVING")}
            loading={loading}
            onConfirm={handleAttend}
            onClose={() => setAttending(null)}
          />
        )}
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  )
}