import * as m from "motion/react-m";

import { highlight } from "../../animations/transitions";
import { segmentRow, segmentStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";

export default function Segments({ labels, active, disabled, className = "", onPick }) {
  const animated = useAnimated("transitions");

  return (
    <div className={`${segmentRow} ${className}`}>
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          onClick={() => onPick(i)}
          disabled={disabled}
          className={`${segmentStyle} ${i === active ? "text-ink" : "text-gray-500"}`}
        >
          {label}
          {i === active && <m.span {...animated(highlight("segment", active))} className="absolute inset-x-0 -bottom-1 h-1 bg-cyan-500" />}
        </button>
      ))}
    </div>
  )
}