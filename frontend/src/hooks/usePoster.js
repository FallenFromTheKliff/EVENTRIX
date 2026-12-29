import { useLayoutEffect, useRef } from "react";
import { animate } from "motion/mini";

import { useAnimations } from "../store/useAnimations";

import { flight } from "../animations/transitions";

const free = ["overflow-visible!", "opacity-100!", "transform-none!", "z-1!"];
const last = new Map();

const cropOf = (image) => {
  const box = image.getBoundingClientRect();
  const frame = image.parentElement.getBoundingClientRect();
  return { box, sides: [frame.top - box.top, box.right - frame.right, box.bottom - frame.bottom, frame.left - box.left].map((side) => Math.max(0, side)) };
};
const toClip = (sides, scale) => `inset(${sides.map((side) => `${side / scale}px`).join(" ")} round ${12 / scale}px)`;

export default function usePoster(id) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!id) return;

    const image = ref.current;
    const from = last.get(id);
    const start = performance.now();
    let land;

    if (from && start - from.time < 500 && useAnimations.getState().transitions) {
      const parents = [];
      for (let parent = image.parentElement; parent.tagName !== "MAIN"; parent = parent.parentElement) parents.push(parent);
      parents.forEach(({ classList }) => classList.add(...free));
      const { box, sides } = cropOf(image);
      const scale = from.box.width / box.width;
      image.style.transformOrigin = "0 0";
      const controls = animate(image, {
        transform: [`translate(${from.box.left - box.left}px, ${from.box.top - box.top - window.scrollY}px) scale(${scale})`, "translate(0px, 0px) scale(1)"],
        clipPath: [toClip(from.sides, scale), toClip(sides, 1)]
      }, flight);
      land = () => {
        land = null;
        controls.cancel();
        parents.forEach(({ classList }) => classList.remove(...free));
      };
      controls.then(() => land?.());
    }

    return () => {
      if (land) land();
      else if (performance.now() - start > 100) last.set(id, { time: performance.now(), ...cropOf(image) });
    };
  }, [id]);

  return ref;
}