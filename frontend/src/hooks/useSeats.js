import { useState } from "react";

import { emptySelection, eventTickets, selectedTickets } from "../utils/tickets";

export default function useSeats(ticketTypes, cartItems) {
  const [selection, setSelection] = useState(emptySelection);
  const tickets = eventTickets(ticketTypes, selection, cartItems);

  return {
    tickets,
    chosen: selectedTickets(tickets),
    updateTicket: (name, change) => setSelection({ ...selection, [name]: { ...selection[name], ...change } })
  };
}