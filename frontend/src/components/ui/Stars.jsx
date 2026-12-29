import * as m from "motion/react-m";
import { IconStar, IconStarFilled } from "@tabler/icons-react";

import { pop } from "../../animations/presses";

import useAnimated from "../../hooks/useAnimated";

export default function Stars({ value, size = 20, onPick }) {
  const animated = useAnimated("presses");

  return (
    <span className="flex gap-1 text-amber-400">
      {[1, 2, 3, 4, 5].map((star) => {
        const Icon = star <= value ? IconStarFilled : IconStar;
        const shape = <m.span key={star <= value} {...animated(star <= value ? pop(star) : {})} className="block"><Icon size={size} /></m.span>;
        return onPick ? (
          <button key={star} type="button" title={`${star} star(s)`} onClick={() => onPick(star)} className="p-1 cursor-pointer transition duration-200 hover:scale-125">
            {shape}
          </button>
        ) : <span key={star}>{shape}</span>;
      })}
    </span>
  )
}