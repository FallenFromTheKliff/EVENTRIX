import { IconCalendarEvent, IconClock, IconMapPin, IconPhoto, IconTag, IconTicketOff } from "@tabler/icons-react";

import { categoryIcons } from "../../data/statcheck";
import { toDate, toTime } from "../../utils/dates";

import PictureSlider from "./PictureSlider";

const lineStyle = "flex items-center gap-2";
const markStyle = `${lineStyle} w-fit text-white text-sm font-bold rounded-md px-3 py-1`;

export default function EventPreview({ eventId, photo, images, index, onChange, title, category, dateTime, showTime, location, price, soldOut }) {
  const CategoryIcon = categoryIcons[category] ?? IconTag;

  return (
    <div className={`relative h-80 shrink-0 ${photo ? "bg-black" : "bg-gray-100"} overflow-hidden sm:h-112 lg:h-auto lg:w-1/2`}>
      {!photo && !images.length && (
        <div className="absolute inset-0 flex flex-col items-center pt-6 text-gray-500 sm:pt-10 lg:pt-40">
          <IconPhoto className="size-16 lg:size-28" />
          <p className="font-bold lg:mt-6">Nothing to see here yet!</p>
          <p className="text-sm">Start by uploading your first image</p>
        </div>
      )}
      <PictureSlider eventId={eventId} photo={photo} images={images} index={index} alt={title} onChange={onChange}>
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black from-40% to-transparent text-white p-5 pt-20 sm:p-8 sm:pt-28">
          <div className="mb-2 flex flex-wrap gap-2">
            {category && <p className={`${markStyle} bg-cyan-500`}><CategoryIcon size={18} />{category}</p>}
            {soldOut && <p className={`${markStyle} bg-red-500`}><IconTicketOff size={18} />SOLD OUT</p>}
          </div>
          <p className={`line-clamp-2 pb-1 text-3xl font-bold wrap-break-word sm:text-4xl 2xl:text-5xl ${title ? "" : "opacity-50"}`}>{title || "Event Title"}</p>
          {dateTime || location ? (
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 sm:text-lg">
              {dateTime && <p className={lineStyle}><IconCalendarEvent size={20} className="text-cyan-500" />{toDate(dateTime, "long")}</p>}
              {showTime && <p className={lineStyle}><IconClock size={20} className="text-cyan-500" />{toTime(showTime)}</p>}
              {location && <p className={lineStyle}><IconMapPin size={20} className="text-cyan-500" />{location}</p>}
            </div>
          ) : <div className="mt-3 h-4 w-3/5 bg-white/20 rounded-sm" />}
          {price && <p className="mt-2 text-2xl font-bold sm:mt-3">{price}</p>}
        </div>
      </PictureSlider>
    </div>
  )
}