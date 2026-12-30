import { useState } from "react";
import { IconFileText, IconSend } from "@tabler/icons-react";

import { useReviews } from "../../store/useReviews";

import { traits } from "../../data/details";
import { categoryIcons } from "../../data/statcheck";
import { toDate } from "../../utils/dates";
import { actionStyle } from "../../utils/styles";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";

import EventField from "../events/EventField";
import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";
import Stars from "../ui/Stars";

const { addReview, updateReview } = useReviews.getState();
const traitStyle = "min-h-11 border-2 text-sm font-bold rounded-full px-4 py-2 cursor-pointer transition duration-200 hover:brightness-50";
const traitColors = {
  Positive: ["border-green-500 text-green-400", "border-green-500 bg-green-500 text-white"],
  Negative: ["border-red-500 text-red-400", "border-red-500 bg-red-500 text-white"]
};

export default function ReviewForm({ booking, review, onSave, onCancel }) {
  const { loading, runner, texter } = useLoadingText();
  const { message, fail, closeMessage } = useMessage();
  const [stars, setStars] = useState(review?.stars ?? 0);
  const [trait, setTrait] = useState(review?.trait ?? "");
  const [notes, setNotes] = useState(review?.notes ?? "");
  const Icon = categoryIcons[booking.eventCategory] ?? categoryIcons.Concert;

  const handleSubmit = () => runner(async () => {
    try {
      const data = { stars, trait, notes: notes.trim() };
      await (review ? updateReview(review.id, data) : addReview(booking.eventId, data));
      onSave(review ? "Review updated!" : "Review submitted!");
    } catch (error) {
      fail("Failed to save your Review!", error);
    }
  });

  return (
    <div className="flex flex-col bg-zinc-800 overflow-hidden rounded-xl outlined md:flex-row">
      <div className="flex shrink-0 flex-col items-center justify-center gap-5 bg-linear-to-b from-cyan-500 to-blue-950 text-center text-white p-6 md:w-72 xl:w-100 xl:p-8 light:to-blue-600">
        <Icon size={80} />
        <div>
          <h3 className="text-2xl font-bold">{booking.eventTitle}</h3>
          <p className="mt-1">{toDate(booking.eventDateTime, "long")}, {booking.eventLocation}</p>
        </div>
        <Stars value={stars} size={36} onPick={setStars} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-6 border-t-2 border-dashed border-zinc-600 p-5 sm:p-8 md:border-t-0 md:border-l-2">
        <div>
          <p className="mb-3 text-sm">What stood out?</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(traits).flatMap(([group, names]) => names.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setTrait(name)}
                className={`${traitStyle} ${traitColors[group][Number(trait === name)]}`}
              >
                {name}
              </button>
            )))}
          </div>
        </div>
        <EventField
          type="textarea"
          name="notes"
          label="Notes:"
          icon={IconFileText}
          placeholder="Tell others what it was like"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <p className="text-sm text-gray-400">You can edit this until an ADMIN replies.</p>
          <div className="flex gap-3">
            {review && <button type="button" onClick={onCancel} disabled={loading} className={`${actionStyle} flex-1 bg-gray-600 text-white`}>CANCEL</button>}
            <button type="button" onClick={handleSubmit} disabled={loading || !stars || !trait} className={`${actionStyle} flex-1 bg-green-500 text-white whitespace-nowrap`}>
              {!loading && <IconSend size={20} />}
              {review ? texter("SAVE REVIEW", "SAVING") : texter("SUBMIT REVIEW", "SUBMITTING")}
            </button>
          </div>
        </div>
      </div>
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  )
}