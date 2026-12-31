import { useState } from "react";
import { Link, useLocation } from "react-router";
import { IconClock, IconLock, IconLogin2, IconMessageCircle, IconSend } from "@tabler/icons-react";

import { useAuth } from "../../store/useAuth";
import { useReviews } from "../../store/useReviews";

import { minutesLeft } from "../../utils/dates";
import { actionStyle, inputStyle } from "../../utils/styles";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import useNow from "../../hooks/useNow";

import Avatar from "../ui/Avatar";
import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";

export default function CommentForm({ eventId, attended, last }) {
  const { user, profile } = useAuth();
  const { pathname } = useLocation();
  const addComment = useReviews((state) => state.addComment);
  const { loading, runner, texter } = useLoadingText();
  const { message, fail, closeMessage } = useMessage();
  const now = useNow();
  const [content, setContent] = useState("");
  const wait = last ? minutesLeft(last, now) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    runner(async () => {
      try {
        await addComment(eventId, content.trim());
        setContent("");
      } catch (error) {
        fail("Failed to post your comment!", error);
      }
    });
  };

  if (!user) return (
    <div className="flex flex-col gap-4 bg-zinc-800 rounded-xl outlined p-5">
      <p className="flex items-center gap-3 text-lg font-bold">
        <IconMessageCircle size={24} className="text-cyan-400" />
        Join the conversation
      </p>
      <p className="text-gray-300">Anyone can read the comments. Log in and attend the event to write your own.</p>
      <Link to="/auth" state={{ mode: "login", from: pathname, event: { eventId } }} className={`${actionStyle} bg-cyan-500 text-white`}>
        <IconLogin2 size={20} />
        LOGIN TO COMMENT
      </Link>
    </div>
  );

  if (!attended) return (
    <div className="flex items-center gap-4 bg-zinc-800 rounded-xl outlined p-5">
      <span className="flex size-12 shrink-0 items-center justify-center bg-zinc-700 rounded-full">
        <IconLock size={24} className="text-gray-300" />
      </span>
      <div>
        <p className="font-bold">Attend this event to comment</p>
        <p className="mt-1 text-sm text-gray-300">Comments open once your booking is Completed.</p>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-zinc-800 rounded-xl outlined p-5">
      <div className="flex items-center gap-4">
        <Avatar name={profile?.name ?? "?"} image={profile?.profileImageUrl} />
        <label htmlFor="comment" className="text-lg font-bold">Share how it was</label>
      </div>
      <textarea
        id="comment"
        rows={5}
        placeholder="Write your comment"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={loading || wait > 0}
        className={`${inputStyle} resize-none disabled:cursor-not-allowed disabled:opacity-50`}
      />
      <p className="flex items-center gap-2 text-sm text-gray-300">
        <IconClock size={18} className="text-cyan-400" />
        {wait > 0 ? `You can comment again in ${wait} minute(s)` : "One comment every hour"}
      </p>
      <button type="submit" disabled={loading || wait > 0 || !content.trim()} className={`${actionStyle} bg-cyan-500 text-white`}>
        {!loading && <IconSend size={20} />}
        {texter("POST COMMENT", "POSTING")}
      </button>
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </form>
  )
}