import { ticketNames, defaultTicketPrice, defaultTicketQuantity, seatingWords } from "../data/details";
import { isUpcoming } from "./dates";

export const findTicket = (ticketTypes = [], name) => ticketTypes.find((ticket) => ticket.name === name);
export const selectedTickets = (tickets) => tickets.filter(({ enabled }) => enabled);
export const ticketCount = (tickets) => tickets.reduce((sum, ticket) => sum + Number(ticket.availableQuantity || 0), 0);
export const countWords = (text) => text.split(/\s+/).filter(Boolean).length;
export const validTicketSetup = (tickets) =>
  tickets.length > 0 &&
  tickets.every(({ price, availableQuantity, description }) =>
    countWords(description) > 0 &&
    countWords(description) <= seatingWords &&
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

export const eventTickets = (ticketTypes, quantities, cartItems) => ticketNames.flatMap((name) => {
  const ticket = findTicket(ticketTypes, name);
  return ticket ? [{ ...ticket, quantity: quantities[name] ?? 0, carted: cartItems.filter((item) => item.ticketType.id === ticket.id).reduce((sum, item) => sum + item.quantity, 0) }] : [];
});
export const totalPrice = (tickets, key) => tickets.reduce((sum, ticket) => sum + ticket.price * Number(ticket[key]), 0);

export const toBooking = ({ id, ticketType, quantity, ...item }) => ({
  ...item,
  cartItemId: id,
  quantity,
  ticketName: ticketType.name,
  totalAmount: ticketType.price * quantity,
  status: "PENDING"
});
export const toPeso = (value, minimumFractionDigits = 2) => `₱${Number(value).toLocaleString("en-US", { minimumFractionDigits })}`;