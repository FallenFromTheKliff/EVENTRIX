import { useRef } from "react";
import * as m from "motion/react-m";

import { countUp } from "../../animations/texts";

import useAnimated from "../../hooks/useAnimated";

const plain = (value) => Math.round(value).toLocaleString("en-US");

export default function Counter({ value, format = plain }) {
  const ref = useRef(null);
  const animated = useAnimated("texts");

  return (
    <m.span
      ref={ref}
      {...animated(countUp(value))}
      onUpdate={(latest) => { ref.current.textContent = format(latest["--count"]); }}
      className="tabular-nums"
    >
      {format(value)}
    </m.span>
  )
}