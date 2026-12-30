const turn = ({ currentTarget, clientX, clientY, pointerType }) => {
  if (pointerType !== "mouse") return;
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  currentTarget.firstElementChild.style.transform = `perspective(60rem) rotateX(${(0.5 - (clientY - top) / height) * 6}deg) rotateY(${((clientX - left) / width - 0.5) * 6}deg)`;
};
const rest = ({ currentTarget }) => {
  currentTarget.firstElementChild.style.transform = "";
};

export const tilt = { onPointerMove: turn, onPointerLeave: rest };
export const lift = { whileHover: { y: -6 }, transition: { duration: 0.2, ease: "easeOut" } };
export const beat = (on) => ({ initial: false, animate: { scale: on ? [1, 1.4, 1] : 1 }, transition: { duration: 0.3 } });
export const pop = (order = 0) => ({
  initial: { opacity: 0, scale: 0.5 },
  animate: { opacity: 1, scale: 1 },
  transition: { type: "spring", duration: 0.4, bounce: 0.5, delay: order * 0.05 }
});
export const draw = { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.3 } };
export const shake = (error) => ({ initial: false, animate: { x: error ? [0, -8, 8, -4, 4, 0] : 0 }, transition: { duration: 0.35 } });
export const notice = { initial: { opacity: 0, y: -6 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.2 } };
export const tear = (torn) => ({ initial: false, animate: { "--tear": torn ? "12px" : "0px" }, transition: { duration: 0.4, ease: "backOut" } });
export const stamp = {
  initial: { opacity: 0, scale: 1.8, rotate: -8 },
  animate: { opacity: 1, scale: 1, rotate: 0 },
  transition: { duration: 0.3, ease: "backOut" }
};
export const toss = (x, y) => [
  {
    opacity: [1, 1, 0.6],
    transform: [`translate(${x}px, ${y}px) scale(1) rotate(0deg)`, `translate(${x * 0.55}px, ${y * 0.3}px) scale(1.4) rotate(-14deg)`, "translate(0px, 0px) scale(0.6) rotate(20deg)"]
  },
  { duration: 0.45, ease: "easeInOut" }
];