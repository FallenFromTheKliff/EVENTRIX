import { useState, useEffect } from "react";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../../store/pick";
import { useAuth } from "../../store/useAuth";
import { useReviews } from "../../store/useReviews";
import { useTransactions } from "../../store/useTransactions";

import { timeAgo } from "../../utils/dates";
import { emptyStyle, inputStyle, quietStyle, titleStyle } from "../../utils/styles";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import useNow from "../../hooks/useNow";
import usePagination from "../../hooks/usePagination";

import Reveal from "../ui/Reveal";
import Avatar from "../ui/Avatar";
import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";
import Pagination from "../ui/Pagination";
import CommentForm from "./CommentForm";

const { refreshComments, removeComment } = useReviews.getState();
const colors = { public: "bg-zinc-800", USER: "bg-zinc-800", ADMIN: "bg-zinc-900" };

export default function Comments({ eventId }) {
  const role = useAuth(({ user }) => user?.role ?? "public");
  const userId = useAuth(({ profile }) => profile?.userId);
  const { comments, commentsLoading, commentsError } = useReviews(useShallow(pick("comments")));
  const { bookings, bookingsLoading } = useTransactions(useShallow(pick("bookings")));
  const { page, shown, pages, setPage, items } = usePagination(comments, 5);
  const { loading, runner, texter } = useLoadingText();
  const { message, fail, closeMessage } = useMessage();
  const now = useNow();
  const [removing, setRemoving] = useState(null);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    refreshComments(eventId);
  }, [eventId]);

  useEffect(() => {
    if (role === "USER" && bookingsLoading) useTransactions.getState().refreshBookings();
  }, [role, bookingsLoading]);

  const handleOpen = (id, warned) => () => {
    setWarning("");
    setRemoving({ id, warned });
  };
  const handleRemove = () => runner(async () => {
    try {
      await removeComment(removing.id, removing.warned ? warning.trim() : undefined);
    } catch (error) {
      fail("Failed to remove the comment!", error);
    } finally {
      setRemoving(null);
    }
  });

  return (
    <section>
      <div className="flex items-end justify-between gap-4 border-b-4 border-zinc-900">
        <h2 className={titleStyle}>
          <Reveal variant="type">Comments</Reveal>
        </h2>
        <p className="pb-3 text-gray-300">{comments.length} comment(s)</p>
      </div>
      <div className={`mt-8 grid items-start gap-6 ${role !== "ADMIN" ? "xl:grid-cols-[24rem_minmax(0,1fr)] xl:gap-8" : ""}`}>
        {role !== "ADMIN" && (
          <Reveal>
            <CommentForm
              eventId={eventId}
              attended={bookings.some((booking) => booking.eventId === eventId && booking.status === "COMPLETED")}
              last={comments.find((comment) => comment.userId === userId)?.createdAt}
            />
          </Reveal>
        )}
        <div className="flex min-w-0 flex-col gap-4">
          {commentsError || !comments.length ? (
            <p className={emptyStyle}>{commentsError ?? (commentsLoading ? "Loading comments..." : "No one has commented yet...")}</p>
          ) : (
            <Popups key={shown} mode="popLayout">
              {items.map((comment, i) => (
                <Reveal key={comment.id} order={i} among={items.length} className={`flex flex-wrap items-center gap-x-4 gap-y-3 ${colors[role]} rounded-xl outlined p-4 sm:p-5`}>
                  <div className="flex min-w-0 flex-1 basis-60 gap-4">
                    <Avatar name={comment.userName} image={comment.userImageUrl} />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <strong>{comment.userName}</strong>
                        {comment.userId === userId && <span className="bg-cyan-500 text-white text-xs font-bold rounded-full px-2 py-0.5">YOU</span>}
                        <span className="text-sm text-gray-400">{!eventId && `${comment.eventTitle}, `}{timeAgo(comment.createdAt, now)}</span>
                      </p>
                      <p className="mt-1 text-gray-300 wrap-anywhere whitespace-pre-line">{comment.content}</p>
                    </div>
                  </div>
                  {role === "ADMIN" && (
                    <div className="flex shrink-0 flex-wrap gap-1.5 max-md:w-full md:self-start">
                      <button type="button" onClick={handleOpen(comment.id, false)} className={`${quietStyle} bg-red-500 text-white`}>
                        <IconTrash size={16} />
                        REMOVE
                      </button>
                      <button type="button" onClick={handleOpen(comment.id, true)} className={`${quietStyle} bg-yellow-500 text-white`}>
                        <IconAlertTriangle size={16} />
                        REMOVE WITH WARNING
                      </button>
                    </div>
                  )}
                </Reveal>
              ))}
            </Popups>
          )}
          <Pagination page={page} pages={pages} among={items.length} onChange={setPage} className="pt-4" />
        </div>
      </div>
      <Popups>
        {removing && (
          <ConfirmModal
            message={removing.warned ? "Remove with a warning?" : "Remove comment?"}
            description={removing.warned ? "The USER will get your message in their notifications." : "The USER will be told that it goes against EVENTRIX's rules."}
            confirmText={texter("REMOVE", "REMOVING")}
            loading={loading}
            disabled={removing.warned && !warning.trim()}
            onConfirm={handleRemove}
            onClose={() => setRemoving(null)}
          >
            {removing.warned && (
              <textarea
                rows={4}
                placeholder="Tell them why it was removed"
                value={warning}
                onChange={(e) => setWarning(e.target.value)}
                className={`${inputStyle} resize-none`}
              />
            )}
          </ConfirmModal>
        )}
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </section>
  )
}