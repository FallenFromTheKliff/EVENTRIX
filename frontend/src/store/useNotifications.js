import { create } from "zustand";

import axiosClient from "../api/axiosClient";
import load from "../api/loadTime";
import { resetWithUser } from "./useAuth";

export const useNotifications = create((set, get) => ({
  notifications: [],
  notificationsLoading: true,
  notificationsError: null,

  refreshNotifications: async () => set(await load("notifications", "/user/notifications", "Oops, we couldn't load your notifications... Try refreshing the page!")),
  markAllRead: async () => {
    await axiosClient.put("/user/notifications/read");
    set({ notifications: get().notifications.map((notification) => ({ ...notification, seen: true })) });
  }
}));

resetWithUser(useNotifications);