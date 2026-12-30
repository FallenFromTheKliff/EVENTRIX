import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../../store/pick";
import { useTransactions } from "../../store/useTransactions";

import { bookingButton } from "../../utils/styles";
import { transactionTable } from "../../utils/tables";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";

import BookingTable from "../../components/transactions/BookingTable";
import ConfirmModal from "../../components/ui/ConfirmModal";
import Popups from "../../components/ui/Popups";

const { refreshTransactions, updateTransactionStatus } = useTransactions.getState();

export default function Transactions() {
  const { transactions, transactionsLoading, transactionsError } = useTransactions(useShallow(pick("transactions")));
  const { key } = useLocation();
  const { loading, runner, texter } = useLoadingText();
  const { message, fail, closeMessage } = useMessage();
  const [action, setAction] = useState(null);

  useEffect(() => {
    refreshTransactions();
  }, []);

  const handleAsk = (bookingId, status, message) => () => setAction({ bookingId, status, message });
  const handleAction = () => runner(async () => {
    try {
      await updateTransactionStatus(action.bookingId, action.status);
    } catch (error) {
      fail("Failed to update the booking!", error);
    } finally {
      setAction(null);
    }
  });

  return (
    <div className="flex flex-1 flex-col">
      <title>Transactions | EVENTRIX</title>
      <BookingTable
        key={key}
        title="Transaction History"
        name="transactions"
        placeholder="Search client, event or ID..."
        empty="No transactions yet..."
        columns={transactionTable}
        bookings={transactions}
        loading={transactionsLoading}
        error={transactionsError}
        statuses
        admin
      >
        {({ bookingId, status }) => status === "PROCESSING" && (
          <>
            <button type="button" onClick={handleAsk(bookingId, "CANCELLED", "Confirm cancellation?")} className={`${bookingButton} bg-red-500 text-white`}>
              CONFIRM CANCELLATION
            </button>
            <button type="button" onClick={handleAsk(bookingId, "PAID", "Reject cancellation?")} className={`${bookingButton} bg-cyan-500 text-white`}>
              REJECT CANCELLATION
            </button>
          </>
        )}
      </BookingTable>
      <Popups>
        {action && (
          <ConfirmModal
            message={action.message}
            description="This will update the status of the booking."
            confirmText={texter("CONFIRM", "UPDATING")}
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