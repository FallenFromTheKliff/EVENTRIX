import { useState } from "react";

import { eventTickets } from "../utils/tickets";

export default function useTickets(ticketTypes, cartItems) {
  const [quantities, setQuantities] = useState({});
  const tickets = eventTickets(ticketTypes, quantities, cartItems);

  return {
    tickets,
    chosen: tickets.filter(({ quantity }) => quantity > 0),
    changeQuantity: ({ name, availableQuantity }, quantity) => setQuantities({ ...quantities, [name]: Math.min(availableQuantity, Math.max(0, Number(quantity) || 0)) })
  };
}