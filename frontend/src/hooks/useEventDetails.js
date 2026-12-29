import { useState, useEffect } from "react";
import { useLocation } from "react-router";

import { useEvents } from "../store/useEvents";
import { toSlug } from "../utils/events";

export default function useEventDetails(slug) {
  const id = useLocation().state?.eventId;
  const loaded = useEvents(({ events }) => events.find(({ eventId, title }) => id ? eventId === id : toSlug(title) === slug));
  const [event, setEvent] = useState(null);

  useEffect(() => {
    if (!slug) return;

    let active = true;
    const { getEventById, getEventBySlug } = useEvents.getState();

    (id ? getEventById(id) : getEventBySlug(slug))
      .then((data) => {
        if (active) setEvent(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [slug, id]);

  return event ?? loaded;
}