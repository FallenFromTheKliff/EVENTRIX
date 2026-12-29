import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useTheme = create(persist((set) => ({
  theme: "dark",
  changeTheme: (theme) => set({ theme })
}), { name: "theme" }));