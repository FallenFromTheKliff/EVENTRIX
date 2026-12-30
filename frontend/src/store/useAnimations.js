import { create } from "zustand";
import { persist } from "zustand/middleware";

const kinds = ["entrances", "texts", "popups", "transitions", "presses"];
const all = (on) => Object.fromEntries(kinds.map((kind) => [kind, on]));

export const useAnimations = create(persist((set) => ({
  ready: true,
  ...all(!window.matchMedia("(prefers-reduced-motion: reduce)").matches),
  toggleAnimation: (kind) => set((state) => ({ [kind]: !state[kind] })),
  toggleAll: () => set((state) => all(!kinds.some((kind) => state[kind])))
}), { name: "animations", partialize: (state) => Object.fromEntries(kinds.map((kind) => [kind, state[kind]])) }));

const applyPresses = () => document.documentElement.classList.toggle("still", !useAnimations.getState().presses);

applyPresses();
useAnimations.subscribe(applyPresses);