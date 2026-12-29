import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useTheme = create(persist((set) => ({
  theme: "dark",
  changeTheme: (theme) => set({ theme })
}), { name: "theme" }));

const system = window.matchMedia("(prefers-color-scheme: light)");
const applyTheme = () => {
  const { theme } = useTheme.getState();
  document.documentElement.classList.toggle("light", theme === "light" || (theme === "system" && system.matches));
};

applyTheme();
useTheme.subscribe(applyTheme);
system.addEventListener("change", applyTheme);