import { useState, useEffect } from "react";

import { useEvents } from "../store/useEvents";

export default function useTicketSales(eventId) {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    if (!eventId) return;

    let active = true;

    useEvents.getState().getTicketSales(eventId)
      .catch(() => [])
      .then((data) => {
        if (active) setSales(data);
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  return sales;
}