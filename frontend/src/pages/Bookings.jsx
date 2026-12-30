import { useState, useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../store/pick";
import { useTransactions } from "../store/useTransactions";

import { bookingButton } from "../utils/styles";
import { isUpcoming, timeLeft } from "../utils/dates";
import { bookingTable } from "../utils/tables";

import useLoadingText from "../hooks/useLoadingText";
import useMessage from "../hooks/useMessage";
import useNow from "../hooks/useNow";

import BookingTable from "../components/transactions/BookingTable";
import ConfirmModal from "../components/ui/ConfirmModal";
import Popups from "../components/ui/Popups";

const { refreshBookings, cancelBooking, acceptRefund } = useTransactions.getState();

export default function Bookings() {
  const { bookings, bookingsLoading, bookingsError } = useTransactions(useShallow(pick("bookings")));
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const now = useNow();
  const [action, setAction] = useState(null);

  useEffect(() => {
    refreshBookings();
  }, []);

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
      <BookingTable
        title="My Bookings"
        name="bookings"
        placeholder="Search bookings..."
        empty="You haven't booked any events yet..."
        columns={bookingTable}
        bookings={bookings}
        loading={bookingsLoading}
        error={bookingsError}
        statuses
      >
        {(booking) => (
          <>
            {booking.refundable && (
              <>
                <p className="text-sm text-gray-300">
                  {booking.eventStatus === "CLOSING"
                    ? `This event is closing. Your refund goes through by itself in ${timeLeft(booking.closingDeadline, now)}.`
                    : "This event moved after you booked it, so you can still get a refund."}
                </p>
                <button type="button" onClick={() => setAction({ refund: true, bookingId: booking.bookingId })} className={`${bookingButton} bg-green-500 text-white`}>
                  ACCEPT REFUND
                </button>
              </>
            )}
            {booking.status === "PAID" && !booking.refundable && isUpcoming(booking.eventShowTime ?? booking.eventDateTime) && (
              <button type="button" onClick={() => setAction({ bookingId: booking.bookingId })} className={`${bookingButton} bg-red-500 text-white`}>
                CANCEL BOOKING
              </button>
            )}
          </>
        )}
      </BookingTable>
      <Popups>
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
      </Popups>
    </div>
  );
}