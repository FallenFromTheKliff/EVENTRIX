import { categories, ticketNames, defaultTicketPrice, defaultTicketQuantity } from "../data/details";
import { findTicket, isClosed, isSoldOut, selectedTickets, ticketCount } from "./tickets";
import { doorsOpenAt } from "./dates";

export const toSlug = (title) => title.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
export const filled = (value) => String(value ?? "").trim() !== "";

const ticketValues = (name, ticket) => ({
  name,
  price: String(ticket?.price ?? defaultTicketPrice),
  availableQuantity: String(ticket?.availableQuantity ?? defaultTicketQuantity),
  description: ticket?.description ?? "",
  enabled: Boolean(ticket)
});

export const emptyEventValues = {
  title: "",
  description: "",
  category: categories[0].value,
  dateTime: "",
  location: "",
  showTime: "",
  ticketTypes: ticketNames.map((name) => ticketValues(name))
};
export const eventFormValues = ({ title, description, category, dateTime, location, showTime, status, ticketTypes }) => ({
  title,
  description: description ?? "",
  category: category ?? categories[0].value,
  dateTime: dateTime.slice(0, 10),
  location,
  showTime: (showTime ?? dateTime).slice(11, 16),
  status,
  ticketTypes: ticketNames.map((name) => ticketValues(name, findTicket(ticketTypes, name)))
});

export const eventChanges = ({ location, dateTime, showTime, status }, pictures) => ({
  location,
  dateTime: `${dateTime}T00:00`,
  showTime: `${dateTime}T${showTime}`,
  doorsOpen: doorsOpenAt(dateTime, showTime),
  status,
  previewImages: pictures.map(({ id, imageUrl }) => id ? { id } : { imageUrl })
});
export const eventPayload = (data, photo, pictures) => {
  const tickets = selectedTickets(data.ticketTypes);
  return {
    ...eventChanges(data, pictures),
    title: data.title,
    description: data.description,
    category: data.category,
    imageUrl: photo,
    price: Math.min(...tickets.map(({ price }) => Number(price))),
    ticketTypes: tickets.map(({ name, price, availableQuantity, description }) => ({ name, price, availableQuantity, description })),
    totalTickets: ticketCount(tickets)
  };
};

export const pickFeatured = (events) => events
  .filter((event) => !isClosed(event) && !isSoldOut(event))
  .map((event) => ({ event, order: Math.random() }))
  .toSorted((a, b) => a.order - b.order)
  .slice(0, 4)
  .map(({ event }) => event);