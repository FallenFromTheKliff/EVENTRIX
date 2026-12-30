const quick = { duration: 0.2, ease: "easeOut" };

export const backdrop = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: quick };
export const modal = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
  transition: quick
};
export const sheet = { initial: { opacity: 0, y: 80 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 40 }, transition: quick };
export const menu = {
  initial: { opacity: 0, scale: 0.95, y: -8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: -8 },
  transition: quick
};
export const unroll = {
  initial: { clipPath: "inset(0px -16px 100% -16px)" },
  animate: { clipPath: "inset(0px -16px -24px -16px)" },
  exit: { clipPath: "inset(0px -16px 100% -16px)" },
  transition: quick
};
export const drawer = {
  initial: { x: "-100%" },
  animate: { x: 0 },
  exit: { x: "-100%" },
  transition: { duration: 0.3, ease: "easeInOut" }
};
export const unfold = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.3, ease: "easeInOut" }
};
export const print = {
  initial: { clipPath: "inset(0% 0% 100% 0%)", y: -40 },
  animate: { clipPath: "inset(0% 0% 0% 0%)", y: 0 },
  exit: { opacity: 0, transition: quick },
  transition: { duration: 0.5, ease: "easeOut" }
};