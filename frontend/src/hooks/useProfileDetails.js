import { useState, useEffect } from "react";

import { useAuth } from "../store/useAuth";
import { useEvents } from "../store/useEvents";
import { useReviews } from "../store/useReviews";

export default function useProfileDetails(id) {
  const role = useAuth(({ user }) => user.role);
  const profile = useAuth((state) => state.profile);
  const profileError = useAuth((state) => state.profileError);
  const favorites = useEvents((state) => state.favorites);
  const review = useReviews(({ reviews }) => reviews[0]);
  const [view, setView] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id && role !== "USER") return;

    let active = true;
    const { getStats, getProfileView } = useAuth.getState();

    (id ? getProfileView(id) : Promise.all([getStats(), useEvents.getState().refreshFavorites(), useReviews.getState().refreshReviews()]).then(([stats]) => ({ stats })))
      .then((data) => {
        if (active) setView(data);
      })
      .catch(() => {
        if (active) setError("Sorry, we couldn't load this profile... Try refreshing the page!");
      });

    return () => {
      active = false;
    };
  }, [id, role]);

  return id
    ? { ...view, favorites: view.favorites ?? [], error }
    : { profile, stats: view.stats, favorites, review, error: profileError ?? error };
}