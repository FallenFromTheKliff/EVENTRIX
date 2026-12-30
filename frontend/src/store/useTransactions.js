import { create } from "zustand";

import axiosClient from "../api/axiosClient";
import load from "../api/loadTime";
import { useAuth, resetWithUser } from "./useAuth";

export const useTransactions = create((set, get) => {
  const update = (list, bookingId, changes) => set({
    [list]: get()[list].map((booking) => booking.bookingId === bookingId ? { ...booking, ...changes } : booking)
  });

  return {
    bookings: [],
    bookingsLoading: true,
    bookingsError: null,
    transactions: [],
    transactionsLoading: true,
    transactionsError: null,

    refreshBookings: async () => set(await load("bookings", "/user/bookings", "Sorry, we couldn't retrieve your bookings! Try refreshing the page.")),
    cancelBooking: async (bookingId) => {
      await axiosClient.delete(`/user/bookings/${bookingId}`);
      update("bookings", bookingId, { status: "PROCESSING" });
    },
    completeBooking: async (bookingId) => update("bookings", bookingId, (await axiosClient.put(`/user/bookings/${bookingId}/complete`)).data),
    getReceipt: async (bookingId) => (await axiosClient.get(`/${useAuth.getState().user.role === "ADMIN" ? "admin" : "user"}/bookings/${bookingId}/receipt`)).data,
    acceptRefund: async (bookingId) => update("bookings", bookingId, (await axiosClient.put(`/user/bookings/${bookingId}/refund`)).data),

    refreshTransactions: async () => set(await load("transactions", "/admin/transactions", "Oops, we couldn't load the transactions... Try refreshing the page!")),
    updateTransactionStatus: async (bookingId, status) => update("transactions", bookingId, (await axiosClient.put(`/admin/bookings/${bookingId}/status`, null, { params: { status } })).data)
  };
});

resetWithUser(useTransactions);