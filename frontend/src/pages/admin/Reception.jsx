import { useState, useEffect } from "react";
import { IconFileText, IconLock, IconSend } from "@tabler/icons-react";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../../store/pick";
import { useReviews } from "../../store/useReviews";

import { traitStyle } from "../../data/details";
import { toDate } from "../../utils/dates";
import { actionStyle, badgeStyle, emptyStyle, messageStyle, titleStyle } from "../../utils/styles";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import usePagination from "../../hooks/usePagination";

import Comments from "../../components/comments/Comments";
import EventField from "../../components/events/EventField";
import Avatar from "../../components/ui/Avatar";
import ConfirmModal from "../../components/ui/ConfirmModal";
import Popups from "../../components/ui/Popups";
import Pagination from "../../components/ui/Pagination";
import Reveal from "../../components/ui/Reveal";
import Stars from "../../components/ui/Stars";

const { refreshReviews, replyToReview } = useReviews.getState();

export default function Reception() {
  const { reviews, reviewsLoading, reviewsError } = useReviews(useShallow(pick("reviews")));
  const { page, pages, setPage, items } = usePagination([...reviews].sort((a, b) => Boolean(a.reply) - Boolean(b.reply)), 4);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const [chosen, setChosen] = useState(null);
  const [reply, setReply] = useState("");
  const review = reviews.find(({ id }) => id === chosen) ?? items[0];

  useEffect(() => {
    refreshReviews();
  }, []);

  const handleChoose = (id) => () => {
    setChosen(id);
    setReply("");
  };
  const handleReply = () => runner(async () => {
    try {
      setChosen(review.id);
      await replyToReview(review.id, reply.trim());
      setReply("");
      succeed("Reply sent!");
    } catch (error) {
      fail("Failed to send your reply!", error);
    }
  });

  return (
    <div className="flex flex-1 flex-col gap-12">
      <title>Reception | EVENTRIX</title>
      <section>
        <div className="flex flex-wrap items-end gap-x-4">
          <h2 className={`relative ${titleStyle}`}>
            <Reveal variant="type">Event Reception</Reveal>
          </h2>
          <p className="text-gray-300 max-md:order-2 max-md:w-full max-md:pt-3 md:ml-auto md:pb-3">{reviews.filter((item) => !item.reply).length} Review(s) waiting for a reply</p>
          <div className="order-1 h-1 w-full bg-zinc-900 light:bg-zinc-600" />
        </div>
        {reviewsError ? (
          <p className={messageStyle}>{reviewsError}</p>
        ) : !review ? (
          <p className={emptyStyle}>{reviewsLoading ? "Loading Reviews..." : "No one has written a Review yet..."}</p>
        ) : (
          <div className="mt-8 grid items-start gap-6 xl:grid-cols-5 xl:gap-8">
            <div className="flex flex-col gap-4 xl:col-span-2">
              {items.map((item, i) => (
                <Reveal key={item.id} order={i}>
                  <button
                    type="button"
                    onClick={handleChoose(item.id)}
                    className={`flex w-full items-center gap-4 bg-zinc-900 text-left rounded-xl p-4 cursor-pointer transition duration-200 hover:brightness-75 ${item.id === review.id ? "ring-4 ring-cyan-500" : "outlined"}`}
                  >
                    <Avatar name={item.userName} className="size-14" />
                    <span className="min-w-0 flex-1 space-y-2">
                      <span className="block text-lg leading-tight font-bold">{item.eventTitle}</span>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-300">
                        <Stars value={item.stars} size={16} />
                        {item.userName}
                      </span>
                    </span>
                    <span className={`${badgeStyle} shrink-0 font-bold ${item.reply ? "bg-zinc-700" : "bg-yellow-500/20 text-yellow-400"}`}>{item.reply ? "REPLIED" : "WAITING"}</span>
                  </button>
                </Reveal>
              ))}
              <Pagination page={page} pages={pages} onChange={setPage} className="pt-2" />
            </div>
            <Reveal key={review.id} variant="right" className="flex flex-col gap-6 bg-zinc-900 rounded-xl outlined p-5 sm:p-8 xl:col-span-3">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-gray-300">{review.userName}, {toDate(review.createdAt, "long")}</p>
                  <h3 className="text-2xl font-bold sm:text-3xl">{review.eventTitle}</h3>
                </div>
                <Stars value={review.stars} size={28} />
              </div>
              <p className={`${badgeStyle} ${traitStyle(review.trait)}`}>{review.trait}</p>
              <p className="text-xl leading-relaxed wrap-anywhere whitespace-pre-line">{review.notes || "No notes added."}</p>
              <div className="border-t border-zinc-700 pt-6">
                <EventField
                  type="textarea"
                  name="reply"
                  label={review.reply ? `Replied on ${toDate(review.repliedAt, "long")}:` : "Your reply:"}
                  icon={IconFileText}
                  placeholder="Write the one reply this USER will see"
                  value={review.reply ?? reply}
                  onChange={(e) => setReply(e.target.value)}
                  readOnly={Boolean(review.reply)}
                />
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-sm text-gray-300">
                    <IconLock size={18} />
                    The first ADMIN to reply closes this Review
                  </p>
                  {!review.reply && (
                    <button type="button" onClick={handleReply} disabled={loading || !reply.trim()} className={`${actionStyle} bg-green-500 text-white`}>
                      {!loading && <IconSend size={20} />}
                      {texter("SEND REPLY", "SENDING")}
                    </button>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        )}
      </section>
      <Comments />
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  )
}