import { useState, useEffect } from "react";

import { useTransactions } from "../store/useTransactions";

import { bookingButton, emptyStyle, messageStyle, titleStyle } from "../utils/styles";
import { isUpcoming, timeLeft } from "../utils/dates";
import { bookingFilters, bookingOptions } from "../utils/filters";

import useFilters from "../hooks/useFilters";
import useLoadingText from "../hooks/useLoadingText";
import useMessage from "../hooks/useMessage";
import useNow from "../hooks/useNow";

import BookingCard from "../components/transactions/BookingCard";
import BookingHeader from "../components/transactions/BookingHeader";
import FilterRow from "../components/ui/FilterRow";
import Reveal from "../components/ui/Reveal";
import ConfirmModal from "../components/ui/ConfirmModal";
import Pagination from "../components/ui/Pagination";

export default function Bookings() {
  const { bookings, bookingsLoading, bookingsError, refreshBookings, cancelBooking, acceptRefund } = useTransactions();
  const { filters, handleFilter, page, pages, setPage, items } = useFilters(bookings);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const now = useNow();
  const [action, setAction] = useState(null);

  useEffect(() => {
    refreshBookings();
  }, [refreshBookings]);

  const handleAction = () => runner(async () => {
    try {
      await (action.refund ? acceptRefund : cancelBooking)(action.bookingId);
      if (action.refund) succeed("Booking refunded!");
    } catch (error) {
      fail(action.refund ? "Failed to refund the booking!" : "Failed to cancel booking!", error);
    } finally {
      setAction(null);
    }
  });

  return (
    <div className="flex flex-1 flex-col">
      <title>Bookings | EVENTRIX</title>
      <section className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-end gap-x-4">
          <h2 className={`relative ${titleStyle}`}>
            <Reveal variant="type">My Bookings</Reveal>
          </h2>
          <Reveal variant="slide" className="ml-auto max-sm:order-2 max-sm:mt-3 max-sm:w-full">
            <FilterRow fields={bookingFilters.filter(({ type }) => type === "search")} filters={filters} options={bookingOptions} onChange={handleFilter} />
          </Reveal>
          <div className="order-1 h-1 w-full bg-zinc-900 2xl:order-2" />
          <Reveal variant="slide" className="order-2 w-full sm:mt-3 2xl:order-1 2xl:mt-0 2xl:w-auto">
            <FilterRow fields={bookingFilters.filter(({ type }) => type !== "search")} filters={filters} options={bookingOptions} onChange={handleFilter} />
          </Reveal>
        </div>
        <div className="mt-4 flex flex-1 flex-col space-y-4">
          <Reveal variant="reappear" className="w-full">
            <BookingHeader />
          </Reveal>
          {bookingsLoading && !bookings.length ? (
            <p className={messageStyle}>Loading bookings...</p>
          ) : bookingsError ? (
            <p className={messageStyle}>{bookingsError}</p>
          ) : items.length ? (
            items.map((booking) => (
              <Reveal key={booking.bookingId} className="w-full">
                <BookingCard booking={booking}>
                  {booking.refundable && (
                    <>
                      <p className="text-sm text-gray-300">
                        {booking.eventStatus === "CLOSING"
                          ? `This event is closing. Your refund goes through by itself in ${timeLeft(booking.closingDeadline, now)}.`
                          : "This event moved after you booked it, so you can still get a refund."}
                      </p>
                      <button type="button" onClick={() => setAction({ refund: true, bookingId: booking.bookingId })} className={`${bookingButton} bg-green-500`}>
                        ACCEPT REFUND
                      </button>
                    </>
                  )}
                  {booking.status === "PAID" && !booking.refundable && isUpcoming(booking.eventShowTime ?? booking.eventDateTime) && (
                    <button type="button" onClick={() => setAction({ bookingId: booking.bookingId })} className={`${bookingButton} bg-red-500`}>
                      CANCEL BOOKING
                    </button>
                  )}
                </BookingCard>
              </Reveal>
            ))
          ) : (
            <p className={emptyStyle}>
              {bookings.length ? "No bookings match your filters..." : "You haven't booked any events yet..."}
            </p>
          )}
          <Pagination page={page} pages={pages} onChange={setPage} className="pt-8" />
        </div>
      </section>
      {action && (
        <ConfirmModal
          message={action.refund ? "Accept refund?" : "Cancel booking?"}
          description={action.refund ? "Your booking ends here and its tickets go back to the event." : "A cancellation request will be sent to the admin for confirmation."}
          confirmText={action.refund ? texter("REFUND", "REFUNDING") : texter("CANCEL BOOKING", "CANCELLING")}
          loading={loading}
          onConfirm={handleAction}
          onClose={() => setAction(null)}
        />
      )}
      {message && <ConfirmModal {...message} onClose={closeMessage} />}
    </div>
  );
}