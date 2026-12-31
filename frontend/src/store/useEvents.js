import { create } from "zustand";

import axiosClient from "../api/axiosClient";
import load from "../api/loadTime";
import { useAuth, resetWithUser } from "./useAuth";

import { toSlug, eventChanges, eventPayload } from "../utils/events";
import { emptyEventFilters, months } from "../utils/filters";

const getUrl = () => useAuth.getState().user?.role === "ADMIN" ? "/admin/events" : "/events";
const toParams = ({ name, category, date, status }) => {
  const { startDate, endDate } = months.find(({ value }) => value === date) ?? {};
  return { name: name.trim() || undefined, category: category || undefined, status, startDate, endDate };
};

export const useEvents = create((set, get) => ({
  events: [],
  eventsLoading: true,
  eventsError: null,
  filters: emptyEventFilters,
  favoritesOnly: false,
  favorites: [],
  featured: [],

  handleFilter: ({ target: { name, value } }) => set({ filters: { ...get().filters, [name]: value } }),
  toggleFavoritesOnly: () => set({ favoritesOnly: !get().favoritesOnly }),

  refreshEvents: async () => {
    const { filters } = get();
    set({ eventsLoading: true });
    const loaded = await load("events", getUrl(), "Oops, we couldn't load the events... Try refreshing the page!", { params: toParams(filters) });
    if (filters === get().filters) set(loaded);
  },
  getEventById: async (id) => (await axiosClient.get(`/events/${id}`)).data,
  getAllEvents: async () => (await axiosClient.get(getUrl())).data,
  getEventBySlug: async (slug) => {
    const event = (await get().getAllEvents()).find(({ title }) => toSlug(title) === slug);
    return event && get().getEventById(event.eventId);
  },

  refreshFeatured: async () => {
    if (get().featured.length) return;
    const { data } = await axiosClient.get("/events/featured").catch(() => ({ data: [] }));
    set({ events: data, featured: data });
  },
  refreshFavorites: async () => set({ favorites: (await axiosClient.get("/events/favorites")).data }),
  toggleFavorite: async (id) => {
    const liked = (await axiosClient.post(`/user/events/${id}/like`)).data === "LIKED";
    const update = (event) => event.eventId === id ? { ...event, liked } : event;
    set({ events: get().events.map(update), favorites: get().favorites.map(update) });
  },

  getVenueDates: async (location, excludeId) => (await axiosClient.get("/admin/events/venue-dates", { params: { location, excludeId } })).data,
  getTicketSales: async (id) => (await axiosClient.get(`/admin/events/${id}/sales`)).data,
  createEvent: async (data, photo, pictures) => {
    await axiosClient.post("/admin/events/create", eventPayload(data, photo, pictures));
    set({ events: [] });
  },
  updateEvent: async (id, data, pictures) => {
    await axiosClient.put(`/admin/events/${id}`, eventChanges(data, pictures));
    set({ events: [] });
  },
  archiveEvent: async (id) => {
    await axiosClient.put(`/admin/events/${id}/archive`);
    await get().refreshEvents();
  },
  abortClosing: async (id) => {
    await axiosClient.put(`/admin/events/${id}/abort`);
    await get().refreshEvents();
  }
}));

resetWithUser(useEvents);