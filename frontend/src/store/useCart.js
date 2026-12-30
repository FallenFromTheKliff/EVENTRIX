import { create } from "zustand";

import axiosClient from "../api/axiosClient";
import load from "../api/loadTime";
import { resetWithUser } from "./useAuth";

export const useCart = create((set, get) => {
  const addItem = async (ticketTypeId, quantity, separateItem, onAdded) => {
    const { data } = await axiosClient.post("/user/cart", { ticketTypeId, quantity, separateItem });
    await onAdded?.();
    set({ cartItems: [...get().cartItems.filter(({ id }) => id !== data.id), data] });
  };

  return {
    cartItems: [],
    cartLoading: true,
    cartError: null,

    refreshCart: async () => set(await load("cart", "/user/cart", "I think we lost your cart... Try refreshing the page!", { key: "cartItems" })),
    addToCart: async (tickets) => {
      for (const { ticketTypeId, quantity } of tickets) await addItem(ticketTypeId, quantity, false);
    },
    quickBuy: (ticketTypeId, onAdded) => addItem(ticketTypeId, 1, true, onAdded),
    removeFromCart: async (itemId) => {
      await axiosClient.delete(`/user/cart/items/${itemId}`);
      set({ cartItems: get().cartItems.filter(({ id }) => id !== itemId) });
    },
    checkout: async (payment) => {
      await axiosClient.post("/user/cart/checkout", payment);
      set({ cartItems: get().cartItems.filter(({ id }) => payment.cartItemIds && !payment.cartItemIds.includes(id)) });
    }
  };
});

resetWithUser(useCart);