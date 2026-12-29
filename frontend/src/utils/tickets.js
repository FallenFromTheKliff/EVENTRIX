import { ticketNames, defaultTicketPrice, defaultTicketQuantity } from "../data/details";
import { isUpcoming } from "./dates";

export const findTicket = (ticketTypes = [], name) => ticketTypes.find((ticket) => ticket.name === name);
export const selectedTickets = (tickets) => tickets.filter(({ enabled }) => enabled);
export const ticketCount = (tickets) => tickets.reduce((sum, ticket) => sum + Number(ticket.availableQuantity || 0), 0);
export const validTicketSetup = (tickets) =>
  tickets.length > 0 &&
  tickets.every(({ price, availableQuantity }) =>
    Number(price) >= defaultTicketPrice &&
    Number.isInteger(Number(availableQuantity)) &&
    Number(availableQuantity) >= defaultTicketQuantity
  );

export const priceRange = (ticketTypes) => ticketNames
  .map((name) => findTicket(ticketTypes, name))
  .filter(Boolean)
  .map(({ price }) => `₱${price}`)
  .join(" - ");
export const isClosed = ({ status, showTime, dateTime }) => status !== "ACTIVE" || !isUpcoming(showTime ?? dateTime);
export const isSoldOut = ({ status, ticketTypes }) => status === "ACTIVE" && ticketTypes.length > 0 && ticketTypes.every(({ availableQuantity }) => availableQuantity < 1);

export const emptySelection = Object.fromEntries(ticketNames.map((name) => [name, { enabled: false, quantity: String(defaultTicketQuantity) }]));
export const eventTickets = (ticketTypes, selection, cartItems) => ticketNames.flatMap((name) => {
  const ticket = findTicket(ticketTypes, name);
  return ticket ? [{ ...ticket, ...selection[name], name, carted: cartItems.filter((item) => item.ticketType.id === ticket.id).reduce((sum, item) => sum + item.quantity, 0) }] : [];
});
export const totalPrice = (tickets, key) => tickets.reduce((sum, ticket) => sum + ticket.price * Number(ticket[key]), 0);

export const validSeats = (tickets) =>
  tickets.length > 0 &&
  tickets.every(({ quantity, availableQuantity }) =>
    Number.isInteger(Number(quantity)) &&
    Number(quantity) >= defaultTicketQuantity &&
    Number(quantity) <= availableQuantity
  );

export const toBooking = ({ id, ticketType, quantity, ...item }) => ({
  ...item,
  cartItemId: id,
  quantity,
  ticketName: ticketType.name,
  totalAmount: ticketType.price * quantity,
  status: "PENDING"
});
export const toPeso = (value) => `₱${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;