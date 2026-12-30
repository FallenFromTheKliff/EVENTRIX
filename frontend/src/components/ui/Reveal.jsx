import { useState, useEffect, useRef } from "react";
import { useInView } from "motion/react";
import * as m from "motion/react-m";

import { useAnimations } from "../../store/useAnimations";

import { enter, shuffle } from "../../animations/entrances";
import { rollDelay, rolls, scramble } from "../../animations/texts";

import useAnimated from "../../hooks/useAnimated";

function Type({ children }) {
  const ref = useRef(null);
  const on = useAnimations((state) => state.texts);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!on || !inView) return;
    const text = ref.current;
    let roll = 0;
    const timer = setInterval(() => {
      roll++;
      text.style.visibility = "visible";
      text.textContent = scramble(children, Math.ceil(children.length * roll / rolls));
      if (roll === rolls) clearInterval(timer);
    }, rollDelay);
    return () => clearInterval(timer);
  }, [on, inView, children]);

  return <span ref={ref} className={on ? "invisible" : ""}>{children}</span>;
}

function Lazy({ children, className, ready }) {
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`relative ${className}`}>
      {!ready && !waited && <div className="absolute inset-0 z-10 animate-pulse bg-zinc-700" />}
      {children}
    </div>
  );
}

export default function Reveal({ children, ref, className = "", variant = "up", order = 0, among, ready = true }) {
  const animated = useAnimated("entrances");

  if (variant === "type") return <Type>{children}</Type>;
  if (variant === "lazy") return <Lazy className={className} ready={ready}>{children}</Lazy>;

  return (
    <m.div ref={ref} {...animated(enter(variant, order))} {...animated(among === undefined ? {} : shuffle(among))} className={className}>
      {children}
    </m.div>
  )
}