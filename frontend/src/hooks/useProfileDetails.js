import { useState, useEffect } from "react";

import { useAuth } from "../store/useAuth";
import { useEvents } from "../store/useEvents";

export default function useProfileDetails(role) {
  const [details, setDetails] = useState({ stats: null, favorites: [], error: null });

  useEffect(() => {
    if (role !== "USER") return;

    let active = true;

    Promise.all([useAuth.getState().getStats(), useEvents.getState().getFavorites()])
      .then(([stats, favorites]) => {
        if (active) setDetails({ stats, favorites, error: null });
      })
      .catch(() => {
        if (active) setDetails({ stats: null, favorites: [], error: "Sorry, we couldn't load your profile... Try refreshing the page!" });
      });

    return () => {
      active = false;
    };
  }, [role]);

  return details;
}