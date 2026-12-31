import { useState } from "react";
import { Link } from "react-router";
import * as m from "motion/react-m";
import { IconCalendarEvent, IconClock, IconHeartFilled, IconHourglass, IconLockFilled, IconMapPin } from "@tabler/icons-react";

import { useEvents } from "../../store/useEvents";
import { useCart } from "../../store/useCart";

import { beat, draw, lift } from "../../animations/presses";
import { toSlug } from "../../utils/events";
import { priceRange, isClosed, isSoldOut, findTicket } from "../../utils/tickets";
import { timeLeft, toTime, toDate } from "../../utils/dates";
import { tossTicket } from "../../utils/toss";

import useAnimated from "../../hooks/useAnimated";
import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import useNow from "../../hooks/useNow";

import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";
import Poster from "./Poster";

const colors = { public: "bg-slate-900 text-white", USER: "bg-zinc-800", ADMIN: "bg-zinc-900" };
const buttonStyle = "flex-1 font-bold rounded-md py-2 cursor-pointer transition duration-200 hover:brightness-50 active:scale-95";
const disabledStyle = "disabled:opacity-50 disabled:cursor-default disabled:hover:brightness-100 aria-disabled:opacity-50 aria-disabled:cursor-default aria-disabled:hover:brightness-100";

function Added() {
  const animated = useAnimated("presses");

  return (
    <span className="flex items-center justify-center gap-2">
      <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-3">
        <m.path {...animated(draw)} d="M5 12l5 5l10 -10" />
      </svg>
      ADDED!
    </span>
  );
}

export default function EventCard({ event, role = "public" }) {
  const toggleFavorite = useEvents((state) => state.toggleFavorite);
  const archiveEvent = useEvents((state) => state.archiveEvent);
  const abortClosing = useEvents((state) => state.abortClosing);
  const addQuickBuyToCart = useCart((state) => state.quickBuy);
  const { loading, runner, texter } = useLoadingText();
  const quickBuy = useLoadingText(500);
  const now = useNow();
  const animated = useAnimated("presses");
  const { message, fail, closeMessage } = useMessage();
  const [confirming, setConfirming] = useState(false);
  const [added, setAdded] = useState(false);

  const handleStatus = () => runner(async () => {
    try {
      await (event.status === "CLOSING" ? abortClosing : archiveEvent)(event.eventId);
    } catch (error) {
      fail("Failed to update the event!", error);
    } finally {
      setConfirming(false);
    }
  });

  const handleQuickBuy = ({ currentTarget }) => {
    if (added) return;

    quickBuy.runner(async () => {
      try {
        const ticket = findTicket(event.ticketTypes, "STANDARD");

        if (!ticket || ticket.availableQuantity < 1) {
          fail("Standard tickets are unavailable!");
          return;
        }

        await addQuickBuyToCart(ticket.id, () => tossTicket(currentTarget));
        setAdded(true);
        setTimeout(() => setAdded(false), 1000);
      } catch (error) {
        fail("Failed to add to cart!", error);
      }
    });
  };

  return (
    <>
      <m.div {...animated(lift)} className={`group flex flex-col h-full min-h-136 ${colors[role]} overflow-hidden rounded-xl outlined ${role === "public" ? "" : "shadow-2xl shadow-black/60 light:shadow-none"} ${isSoldOut(event) ? "brightness-75" : ""}`}>
        <div className="relative">
          <Poster id={event.eventId} src={event.thumbnailUrl} alt={event.title} className="h-72 w-full" />
          {role === "USER" && (
            <button
              onClick={() => toggleFavorite(event.eventId).catch((error) => fail("Failed to update your favorites!", error))}
              className={`absolute top-3 right-3 bg-black/50 rounded-full p-2 cursor-pointer transition duration-200 hover:brightness-50 ${event.liked ? "text-red-500" : "text-white"}`}
            >
              <m.span {...animated(beat(event.liked))} className="block"><IconHeartFilled size={28} /></m.span>
            </button>
          )}
          {role === "ADMIN" && event.status === "ARCHIVED" && (
            <div className="absolute top-3 right-3 bg-black/50 rounded-full p-2 text-red-500">
              <IconLockFilled size={28} />
            </div>
          )}
          {role === "ADMIN" && event.status === "CLOSING" && (
            <p className="absolute top-3 right-3 flex items-center gap-2 bg-black/70 text-sm font-bold text-white rounded-full px-3 py-2">
              <IconHourglass size={18} />
              Closes in {timeLeft(event.closingDeadline, now)}
            </p>
          )}
        </div>
        <div className="space-y-1 p-4">
          <h3 className="text-2xl font-bold">{event.title}</h3>
          <p className="flex items-center gap-2 text-sm text-gray-300">
            <IconCalendarEvent size={18} className="shrink-0 text-cyan-400" />
            {toDate(event.dateTime)}
          </p>
          <p className="flex items-center gap-2 text-sm text-gray-300">
            <IconClock size={18} className="shrink-0 text-cyan-400" />
            {toTime(event.showTime)}
          </p>
          <p className="flex items-center gap-2 text-sm text-gray-300">
            <IconMapPin size={18} className="shrink-0 text-cyan-400" />
            {event.location}
          </p>
        </div>
        <div className="mt-auto space-y-3 px-4 pb-4">
          <p className="text-lg font-semibold text-cyan-400">{priceRange(event.ticketTypes)}</p>
          <div className="flex gap-3">
            {role === "ADMIN" ? (
              <>
                <Link
                  to={`/edit-event/${toSlug(event.title)}`}
                  state={{ eventId: event.eventId }}
                  className={`${buttonStyle} ${event.status === "ACTIVE" ? "bg-yellow-500 text-white" : "bg-cyan-500 text-white"} text-center`}
                >
                  {event.status === "ACTIVE" ? "EDIT" : "VIEW"}
                </Link>
                {event.status === "ACTIVE" && (
                  <button onClick={() => setConfirming(true)} className={`${buttonStyle} bg-red-500 text-white`}>ARCHIVE</button>
                )}
                {event.status === "CLOSING" && (
                  <button onClick={() => setConfirming(true)} className={`${buttonStyle} bg-green-500 text-white`}>REOPEN</button>
                )}
              </>
            ) : (
              <>
                <Link
                  to={`/events/${toSlug(event.title)}`}
                  state={{ eventId: event.eventId }}
                  onClick={(e) => quickBuy.loading && e.preventDefault()}
                  aria-disabled={quickBuy.loading}
                  className={`${buttonStyle} ${disabledStyle} bg-cyan-500 text-white text-center`}
                >
                  VIEW
                </Link>
                {role === "USER" && <button
                  onClick={handleQuickBuy}
                  disabled={quickBuy.loading || isSoldOut(event) || isClosed(event)}
                  className={`${buttonStyle} ${disabledStyle} ${isSoldOut(event) || isClosed(event) ? "bg-red-500 text-white" : "bg-yellow-500 text-white"}`}
                >
                  {isClosed(event) ? "CLOSED" : isSoldOut(event) ? "SOLD OUT" : added ? <Added /> : quickBuy.texter("QUICK BUY", "ADDING")}
                </button>}
              </>
            )}
          </div>
        </div>
      </m.div>
      <Popups>
        {confirming && (
          <ConfirmModal
            message={event.status === "CLOSING" ? "Reopen event?" : "Archive event?"}
            description={event.status === "CLOSING"
              ? "This stops the closing and lets USERs book again. Bookings that were already refunded stay refunded."
              : "If the event hasn't happened yet, it closes over 3 days while everyone who booked gets their money back. A finished event is archived right away."}
            confirmText={event.status === "CLOSING" ? texter("REOPEN", "REOPENING") : texter("ARCHIVE", "ARCHIVING")}
            loading={loading}
            onConfirm={handleStatus}
            onClose={() => setConfirming(false)}
          />
        )}
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </>
  );
}