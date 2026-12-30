const ease = [0.22, 1, 0.36, 1];
const hidden = {
  up: { opacity: 0, y: 40 },
  right: { opacity: 0, x: 40 },
  left: { opacity: 0, x: -40 },
  slide: { opacity: 0, x: 128 },
  reappear: { opacity: 0 }
};
const inView = { once: true, amount: 0.1 };
const later = (order) => ({ duration: 0.4, delay: order % 4 * 0.06, ease, layout: { duration: 0.35, ease } });

export const enter = (variant, order = 0) => ({
  initial: hidden[variant],
  whileInView: { opacity: 1, x: 0, y: 0 },
  viewport: inView,
  transition: later(order)
});
export const shuffle = (among) => ({
  layout: "position",
  layoutDependency: among,
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } }
});
export const page = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } };
export const rise = (order) => ({ initial: { scaleY: 0 }, whileInView: { scaleY: 1 }, viewport: inView, transition: later(order) });
export const grow = (order) => ({ initial: { scaleX: 0 }, whileInView: { scaleX: 1 }, viewport: inView, transition: later(order) });
export const fan = (side) => ({
  initial: { opacity: 0, x: `${side * -40}%`, rotate: side * -6 },
  animate: { opacity: 1, x: 0, rotate: 0 },
  transition: { duration: 0.5, delay: 0.2, ease }
});