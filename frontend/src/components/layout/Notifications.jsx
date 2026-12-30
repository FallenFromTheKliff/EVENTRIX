import { useState } from "react";
import { Link } from "react-router";
import * as m from "motion/react-m";

import { useNotifications } from "../../store/useNotifications";
import { useTransactions } from "../../store/useTransactions";

import { menu } from "../../animations/popups";
import { notificationTypes } from "../../data/statcheck";
import { timeAgo } from "../../utils/dates";
import { toSlug } from "../../utils/events";
import { emptyStyle, quietStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";
import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import useNow from "../../hooks/useNow";

import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";

export default function Notifications({ onClose }) {
  const { notifications, notificationsLoading, notificationsError, refreshNotifications, markAllRead } = useNotifications();
  const acceptRefund = useTransactions((state) => state.acceptRefund);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const now = useNow();
  const animated = useAnimated("popups");
  const [refunding, setRefunding] = useState(null);

  const handleRefund = () => runner(async () => {
    try {
      await acceptRefund(refunding);
      succeed("Booking refunded!");
      refreshNotifications();
    } catch (error) {
      fail("Failed to refund the booking!", error);
    } finally {
      setRefunding(null);
    }
  });

  return (
    <>
      <m.section {...animated(menu)} className="absolute inset-x-3 top-full z-20 origin-top-right bg-zinc-900 text-ink mt-1 overflow-hidden rounded-md border border-zinc-700 shadow-lg shadow-black/50 sm:left-auto sm:w-110 lg:right-10">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-xl font-bold">Notifications</h2>
          {notifications.some(({ seen }) => !seen) && (
            <button
              type="button"
              onClick={() => markAllRead().catch((error) => fail("Failed to update your notifications!", error))}
              className="min-h-11 text-sm font-bold text-cyan-400 cursor-pointer transition duration-200 hover:brightness-50"
            >
              MARK ALL AS READ
            </button>
          )}
        </div>
        <ul className="max-h-[70dvh] overflow-y-auto">
          {notificationsError ? (
            <li className={emptyStyle}>{notificationsError}</li>
          ) : !notifications.length ? (
            <li className={`${emptyStyle} border-t border-zinc-700`}>{notificationsLoading ? "Loading notifications..." : "Nothing new for now..."}</li>
          ) : notifications.map(({ id, type, title, message, eventId, bookingId, seen, createdAt }) => {
            const { icon: Icon, color, to, state, label } = notificationTypes[type];
            return (
              <li key={id} className={`flex gap-4 border-t border-zinc-700 px-5 py-4 ${seen ? "" : "bg-cyan-500/10"}`}>
                <Icon size={24} className={`mt-0.5 shrink-0 ${color}`} />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-bold">{title}</p>
                  <p className="text-sm text-gray-300">{message}</p>
                  <div className="flex items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-gray-400">{timeAgo(createdAt, now)}</p>
                    {type === "EVENT_CLOSING" && (
                      <button type="button" onClick={() => setRefunding(bookingId)} className={`${quietStyle} bg-green-500 text-white`}>ACCEPT REFUND</button>
                    )}
                    {label && (
                      <Link
                        to={to ?? `/events/${toSlug(title.replace("New event: ", ""))}`}
                        state={to ? state : { eventId }}
                        onClick={onClose}
                        className={`${quietStyle} bg-cyan-500 text-white hover:brightness-50`}
                      >
                        {label}
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </m.section>
      <Popups>
        {refunding && (
          <ConfirmModal
            message="Accept refund?"
            description="Your booking ends here and its tickets go back to the event."
            confirmText={texter("REFUND", "REFUNDING")}
            loading={loading}
            onConfirm={handleRefund}
            onClose={() => setRefunding(null)}
          />
        )}
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </>
  )
}