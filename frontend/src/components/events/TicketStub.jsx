import { tilt } from "../../animations/presses";
import { ticketBadges } from "../../data/statcheck";

import useAnimated from "../../hooks/useAnimated";

const colors = { USER: "bg-zinc-700", ADMIN: "bg-zinc-800 outlined" };

export default function TicketStub({ name, role, muted, children }) {
  const animated = useAnimated("presses");
  const { color, icon: TicketIcon } = ticketBadges[name];

  return (
    <div {...animated(tilt)} className="@container">
      <div className={`flex flex-col ${colors[role]} overflow-hidden rounded-xl transition-transform duration-200 [--cut:9rem] [--low:calc(100%-3.25rem)] @max-lg:notch-y @lg:flex-row @lg:notch-x`}>
        <div className={`flex h-13 shrink-0 items-center justify-center gap-3 ${color} @lg:h-auto @lg:w-36 @lg:flex-col ${muted ? "opacity-50" : ""}`}>
          <TicketIcon className="size-7 @lg:size-12" />
          <p className="text-lg font-bold">{name}</p>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-4 border-t-2 border-dashed border-zinc-600 p-4 @lg:min-h-28 @lg:flex-row @lg:items-center @lg:justify-between @lg:border-t-0 @lg:border-l-2 @lg:p-5">
          {children}
        </div>
      </div>
    </div>
  )
}