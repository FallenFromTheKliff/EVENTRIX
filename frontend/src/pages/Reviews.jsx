import { useState, useEffect } from "react";

import { useReviews } from "../store/useReviews";
import { useTransactions } from "../store/useTransactions";

import { emptyStyle, messageStyle, titleStyle } from "../utils/styles";

import useMessage from "../hooks/useMessage";
import usePagination from "../hooks/usePagination";

import Loading from "../components/ui/Loading";
import Reveal from "../components/ui/Reveal";
import ConfirmModal from "../components/ui/ConfirmModal";
import Popups from "../components/ui/Popups";
import Pagination from "../components/ui/Pagination";
import ReviewCard from "../components/reviews/ReviewCard";
import ReviewForm from "../components/reviews/ReviewForm";

export default function Reviews() {
  const { reviews, reviewsLoading, reviewsError, refreshReviews } = useReviews();
  const { bookings, bookingsLoading, bookingsError, refreshBookings } = useTransactions();
  const waiting = bookings.filter(({ eventId, status }, i) =>
    status === "COMPLETED" &&
    !reviews.some((review) => review.eventId === eventId) &&
    bookings.findIndex((booking) => booking.eventId === eventId && booking.status === "COMPLETED") === i
  );
  const { page, pages, setPage, items } = usePagination(reviews, 6);
  const { message, succeed, closeMessage } = useMessage();
  const [editing, setEditing] = useState(null);
  const booking = editing ? bookings.find(({ eventId }) => eventId === editing.eventId) : waiting[0];

  useEffect(() => {
    refreshReviews();
    refreshBookings();
  }, [refreshReviews, refreshBookings]);

  const handleEdit = (review) => () => {
    setEditing(review);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = (text) => {
    setEditing(null);
    succeed(text);
  };

  if (reviewsError || bookingsError) return <p className={messageStyle}>{reviewsError ?? bookingsError}</p>;
  if ((reviewsLoading && !reviews.length) || (bookingsLoading && !bookings.length)) return <Loading>Reviews</Loading>;

  return (
    <div className="flex flex-1 flex-col gap-12">
      <title>Reviews | EVENTRIX</title>
      <section>
        <div className="flex flex-wrap items-end gap-x-4">
          <h2 className={`relative ${titleStyle}`}>
            <Reveal variant="type">My Event Reviews</Reveal>
          </h2>
          <p className="text-gray-300 max-md:order-2 max-md:w-full max-md:pt-3 md:ml-auto md:pb-3">{waiting.length ? `${waiting.length} event(s) waiting for your Review` : "One Review per completed event"}</p>
          <div className="order-1 h-1 w-full bg-zinc-900 light:bg-zinc-600" />
        </div>
        <Reveal key={editing?.id ?? booking?.eventId} className="mt-8">
          {booking ? (
            <ReviewForm booking={booking} review={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
          ) : (
            <p className="bg-zinc-800 text-center text-gray-300 rounded-xl outlined px-5 py-12">Attend an event first, then you can review it here.</p>
          )}
        </Reveal>
      </section>
      <section className="flex flex-1 flex-col">
        <div className="flex items-end justify-between gap-4 border-b-4 border-zinc-900">
          <h2 className={titleStyle}>
            <Reveal variant="type">Written Reviews</Reveal>
          </h2>
          <p className="pb-3 text-gray-300">{reviews.length} Review(s)</p>
        </div>
        {reviews.length ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:gap-8">
            {items.map((review, i) => (
              <Reveal key={review.id} order={i} className="h-full">
                <ReviewCard
                  review={review}
                  image={bookings.find(({ eventId }) => eventId === review.eventId)?.eventImageUrl}
                  onEdit={handleEdit(review)}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className={emptyStyle}>You haven't written any Reviews yet...</p>
        )}
        <Pagination page={page} pages={pages} onChange={setPage} className="pt-8" />
      </section>
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  )
}