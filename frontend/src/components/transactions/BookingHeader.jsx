import { adminColumns, bookingColumns } from "../../utils/styles";

import SortButton from "../ui/SortButton";

export default function BookingHeader({ heads, admin = false }) {
  return (
    <div className={`hidden items-center text-gray-300 rounded-xl outlined md:grid ${admin ? "bg-zinc-900" : "bg-zinc-800"} ${admin ? `${adminColumns} gap-3 px-5 py-3 text-lg` : `${bookingColumns} w-full gap-4 px-6 py-3 text-lg`}`}>
      {heads.map(({ id, ...head }, i) => <SortButton key={id} {...head} className={i > 0 ? "justify-center text-center" : ""} />)}
    </div>
  )
}