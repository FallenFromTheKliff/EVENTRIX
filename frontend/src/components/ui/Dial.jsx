import * as m from "motion/react-m";

import { useAnimations } from "../../store/useAnimations";

import { dial } from "../../animations/texts";

const plain = (value) => Math.round(value).toLocaleString("en-US");
const digits = Array.from({ length: 10 }, (_, digit) => digit);

export default function Dial({ value, format = plain }) {
  const on = useAnimations((state) => state.ready && state.texts);
  const text = format(value);

  if (!on) return text;

  return (
    <span className="inline-flex leading-[1.2] tabular-nums">
      <span className="sr-only">{text}</span>
      {[...text].map((char, i) => {
        const place = text.length - i;
        return /\d/.test(char) ? (
          <span key={place} aria-hidden className="h-[1.2em] overflow-hidden">
            <m.span {...dial(Number(char), place)} className="block">
              {digits.map((digit) => <span key={digit} className="block h-[1.2em]">{digit}</span>)}
            </m.span>
          </span>
        ) : <span key={place} aria-hidden>{char}</span>;
      })}
    </span>
  )
}