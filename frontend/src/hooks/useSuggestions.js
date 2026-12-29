import { useState, useEffect } from "react";

import { useAuth } from "../store/useAuth";
import { useEvents } from "../store/useEvents";

import { isUpcoming } from "../utils/dates";
import { isSoldOut } from "../utils/tickets";

const reasons = [
  ({ liked }) => liked && "You favorited this",
  ({ category }, bookings) => bookings.some(({ eventCategory }) => eventCategory === category) && `You booked ${category}s`,
  ({ location }, _, city) => location === city && `Happening in ${city}`,
  () => "Coming up soon"
];

export default function useSuggestions(bookings) {
  const city = useAuth(({ profile }) => profile?.city);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    useEvents.getState().getAllEvents()
      .catch(() => [])
      .then((data) => {
        if (!active) return;
        setEvents(data);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return {
    loading,
    suggestions: events
      .filter((event) => isUpcoming(event.showTime ?? event.dateTime) && !isSoldOut(event) && !bookings.some(({ eventId, status }) => eventId === event.eventId && !["CANCELLED", "REFUNDED"].includes(status)))
      .map((event) => {
        const rank = reasons.findIndex((reason) => reason(event, bookings, city));
        return { ...event, rank, reason: reasons[rank](event, bookings, city) };
      })
      .sort((a, b) => a.rank - b.rank || new Date(a.dateTime) - new Date(b.dateTime))
      .slice(0, 4)
  };
}