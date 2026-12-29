import { IconCornerDownRight, IconPencil } from "@tabler/icons-react";

import { traitStyle } from "../../data/details";
import { toDate } from "../../utils/dates";
import { actionStyle, badgeStyle } from "../../utils/styles";

import Stars from "../ui/Stars";

import Placeholder from "../../assets/images/EVENTRIX-Placeholder.webp";

export default function ReviewCard({ review, image, onEdit }) {
  return (
    <div className="flex h-full flex-col gap-5 bg-zinc-800 rounded-xl outlined p-5 sm:p-6">
      <div className="flex items-center gap-4 sm:gap-5">
        <img src={image || Placeholder} alt={review.eventTitle} className="size-20 rounded-md object-cover" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-xl leading-tight font-bold">{review.eventTitle}</h3>
            <p className="text-sm text-gray-400">{toDate(review.createdAt, "long")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Stars value={review.stars} />
            <p className={`${badgeStyle} ${traitStyle(review.trait)}`}>{review.trait}</p>
          </div>
        </div>
      </div>
      <p className="flex-1 text-gray-300 wrap-anywhere whitespace-pre-line">{review.notes || "No notes added."}</p>
      {review.reply ? (
        <div className="flex gap-3 bg-zinc-700 rounded-md p-4">
          <IconCornerDownRight size={20} className="mt-0.5 shrink-0 text-cyan-400" />
          <div className="min-w-0">
            <p className="text-sm font-bold">An ADMIN replied on {toDate(review.repliedAt, "long")}, so this is final</p>
            <p className="text-gray-300 wrap-anywhere">{review.reply}</p>
          </div>
        </div>
      ) : onEdit && (
        <div className="flex items-center justify-between gap-4 border-t border-zinc-700 pt-5">
          <p className="text-sm text-gray-400">No reply yet, so you can still edit this</p>
          <button type="button" onClick={onEdit} className={`${actionStyle} bg-yellow-500 text-white !py-2`}>
            <IconPencil size={20} />
            EDIT
          </button>
        </div>
      )}
    </div>
  )
}