import { useState, useEffect } from "react";

import { useTransactions } from "../../store/useTransactions";

import { bookingButton, emptyStyle, messageStyle } from "../../utils/styles";
import { bookingOptions, cartFilters as transactionFilters } from "../../utils/filters";

import useFilters from "../../hooks/useFilters";
import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";

import BookingCard from "../../components/transactions/BookingCard";
import BookingHeader from "../../components/transactions/BookingHeader";
import FilterRow from "../../components/ui/FilterRow";
import Reveal from "../../components/ui/Reveal";
import ConfirmModal from "../../components/ui/ConfirmModal";
import Pagination from "../../components/ui/Pagination";

export default function Transactions() {
  const { transactions, transactionsLoading, transactionsError, refreshTransactions, updateTransactionStatus } = useTransactions();
  const { filters, handleFilter, page, pages, setPage, items } = useFilters(transactions);
  const { loading, runner, texter } = useLoadingText();
  const { message, fail, closeMessage } = useMessage();
  const [action, setAction] = useState(null);

  useEffect(() => {
    refreshTransactions();
  }, [refreshTransactions]);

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
      <section className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-end gap-x-4">
          <h2 className="relative -mb-1 border-b-4 border-cyan-500 pb-3 text-3xl font-bold">
            <Reveal variant="type">Transaction History</Reveal>
          </h2>
          <Reveal variant="slide" className="ml-auto">
            <FilterRow fields={transactionFilters.filter(({ type }) => type === "search")} filters={filters} options={bookingOptions} onChange={handleFilter} />
          </Reveal>
          <div className="bg-zinc-900 order-1 2xl:order-2 h-1 w-full" />
          <Reveal variant="slide" className="order-2 2xl:order-1 mt-3 2xl:mt-0">
            <FilterRow fields={transactionFilters.filter(({ type }) => type !== "search")} filters={filters} options={bookingOptions} onChange={handleFilter} />
          </Reveal>
        </div>
        <div className="mt-4 flex flex-1 flex-col space-y-4">
          <Reveal variant="reappear" className="w-full">
            <BookingHeader admin />
          </Reveal>
          {transactionsLoading && !transactions.length ? (
            <p className={messageStyle}>Loading transactions...</p>
          ) : transactionsError ? (
            <p className={messageStyle}>{transactionsError}</p>
          ) : items.length ? (
            items.map((item) => (
              <Reveal key={item.bookingId} className="w-full">
                <BookingCard booking={item} admin>
                  {item.status === "PROCESSING" && (
                    <>
                      <button type="button" onClick={handleAsk(item.bookingId, "CANCELLED", "Confirm cancellation?")} className={`${bookingButton} bg-red-500`}>
                        CONFIRM CANCELLATION
                      </button>
                      <button type="button" onClick={handleAsk(item.bookingId, "PAID", "Reject cancellation?")} className={`${bookingButton} bg-cyan-500`}>
                        REJECT CANCELLATION
                      </button>
                    </>
                  )}
                </BookingCard>
              </Reveal>
            ))
          ) : (
            <p className={emptyStyle}>No transactions found.</p>
          )}
          <Pagination page={page} pages={pages} onChange={setPage} className="pt-8" />
        </div>
      </section>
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
    </div>
  );
}