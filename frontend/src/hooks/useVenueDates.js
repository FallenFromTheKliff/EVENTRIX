import { useState, useEffect } from "react";

import { useEvents } from "../store/useEvents";

export default function useVenueDates(location, eventId) {
  const [takenDates, setTakenDates] = useState([]);

  useEffect(() => {
    if (!location) return;

    let active = true;

    useEvents.getState().getVenueDates(location, eventId)
      .catch(() => [])
      .then((dates) => {
        if (active) setTakenDates(dates);
      });

    return () => {
      active = false;
    };
  }, [location, eventId]);

  return location ? takenDates : [];
}