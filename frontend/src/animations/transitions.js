const ease = [0.22, 1, 0.36, 1];

export const highlight = (layoutId, layoutDependency) => ({ layoutId, layoutDependency, transition: { duration: 0.3, ease } });
export const swap = (side) => ({
  initial: { opacity: 0, x: side * 40 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.3, ease }
});
export const zoom = (deeper) => ({
  initial: { opacity: 0, scale: deeper ? 0.85 : 1.15 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.3, ease }
});
export const segment = (active, side) => ({
  initial: false,
  animate: active ? { opacity: side ? [0, 1] : 1, x: side ? [side * 40, 0] : 0 } : { opacity: 0, x: 0 },
  transition: { duration: active ? 0.3 : 0, ease }
});
export const picture = (active, side) => ({
  initial: false,
  animate: active ? { opacity: 1, x: side ? [`${side * 100}%`, "0%"] : "0%" } : { opacity: 0, x: `${side * -100}%` },
  transition: { duration: 0.4, ease }
});
export const flight = { duration: 0.45, ease };