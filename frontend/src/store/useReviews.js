import { create } from "zustand";

import axiosClient from "../api/axiosClient";
import load from "../api/loadTime";
import { useAuth, resetWithUser } from "./useAuth";

export const useReviews = create((set, get) => {
  const updateList = (data) => set({ reviews: get().reviews.map((review) => review.id === data.id ? data : review) });

  return {
    reviews: [],
    reviewsLoading: true,
    reviewsError: null,
    comments: [],
    commentsLoading: true,
    commentsError: null,

    refreshReviews: async () => set(await load("reviews", useAuth.getState().user.role === "ADMIN" ? "/admin/reviews" : "/user/reviews", "Oops, we couldn't load the reviews... Try refreshing the page!")),
    getEventReviews: async (eventId) => (await axiosClient.get(`/events/${eventId}/reviews`)).data,
    addReview: async (eventId, data) => set({ reviews: [(await axiosClient.post(`/user/events/${eventId}/reviews`, data)).data, ...get().reviews] }),
    updateReview: async (id, data) => updateList((await axiosClient.put(`/user/reviews/${id}`, data)).data),
    replyToReview: async (id, content) => updateList((await axiosClient.post(`/admin/reviews/${id}/reply`, { content })).data),

    refreshComments: async (eventId) => {
      set({ comments: [], commentsLoading: true });
      set(await load("comments", eventId ? `/events/${eventId}/comments` : "/admin/comments", "Oops, we couldn't load the comments... Try refreshing the page!"));
    },
    addComment: async (eventId, content) => set({ comments: [(await axiosClient.post(`/user/events/${eventId}/comments`, { content })).data, ...get().comments] }),
    removeComment: async (id, message) => {
      await axiosClient.delete(`/admin/comments/${id}`, { params: { message } });
      set({ comments: get().comments.filter((comment) => comment.id !== id) });
    }
  };
});

resetWithUser(useReviews);