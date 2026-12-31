import { create } from "zustand";

import axiosClient from "../api/axiosClient";
import load from "../api/loadTime";

const signedOut = { user: null, profile: null, profileLoading: true, profileError: null };

const getUser = (token) => {
  try {
    const { sub, role, exp } = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return sub && role && exp * 1000 > Date.now() ? { email: sub, role } : null;
  } catch {
    return null;
  }
};

export const useAuth = create((set) => {
  const signOut = () => {
    localStorage.removeItem("token");
    set(signedOut);
  };

  return {
    ...signedOut,
    user: getUser(localStorage.getItem("token")),

    register: (data) => axiosClient.post("/auth/register", data),
    login: async (credentials) => {
      const { data } = await axiosClient.post("/auth/login", credentials);
      const user = getUser(data.jwt);

      if (!user) throw new Error("The server returned an invalid authentication token.");

      localStorage.setItem("token", data.jwt);
      set({ ...signedOut, user });
      return user;
    },
    logout: async () => {
      await axiosClient.post("/user/logout").catch(() => {});
      signOut();
    },
    logoutEverywhere: async () => {
      await axiosClient.post("/user/logout/everywhere");
      signOut();
    },

    refreshProfile: async () => set(await load("profile", "/user/profile", "Sorry, we couldn't load your profile... Try refreshing the page!")),
    updateProfile: async (data) => set({ profile: (await axiosClient.put("/user/profile", data)).data }),
    updateEmail: async (data) => {
      await axiosClient.put("/user/email", data);
      signOut();
    },
    deleteAccount: async (password) => {
      await axiosClient.delete("/user/account", { data: { password } });
      signOut();
    },

    getStats: async () => (await axiosClient.get("/user/stats")).data,
    getProfileView: async (id) => (await axiosClient.get(`/user/profiles/${id}`)).data
  };
});

export const resetWithUser = (store) => useAuth.subscribe(({ user }, previous) => {
  if (user !== previous.user) store.setState(store.getInitialState(), true);
});

if (!useAuth.getState().user) localStorage.removeItem("token");
window.addEventListener("auth:unauthorized", () => useAuth.setState(signedOut));