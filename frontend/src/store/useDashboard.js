import { create } from "zustand";

import load from "../api/loadTime";
import { resetWithUser } from "./useAuth";

const error = "Oops, we couldn't load the dashboard... Try refreshing the page!";

export const useDashboard = create((set) => ({
  summary: null,
  summaryLoading: true,
  summaryError: null,
  sales: [],
  salesLoading: true,
  salesError: null,
  popularEvents: [],
  popularEventsLoading: true,
  popularEventsError: null,
  users: [],
  usersLoading: true,
  usersError: null,

  refreshSummary: async () => set(await load("summary", "/admin/analytics/summary", error)),
  refreshSales: async () => set(await load("sales", "/admin/analytics/sales", error)),
  refreshPopularEvents: async () => set(await load("popularEvents", "/admin/analytics/popular-events", error)),
  refreshUsers: async () => set(await load("users", "/admin/users", "Oops, we couldn't load the users... Try refreshing the page!"))
}));

resetWithUser(useDashboard);