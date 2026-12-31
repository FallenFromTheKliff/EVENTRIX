import { IconCalendar, IconCategory, IconSearch, IconArchive, IconTicket } from "@tabler/icons-react";
import { eventStatuses } from "../data/statcheck";
import { categories, months as monthNames } from "../data/details";

export const emptyEventFilters = { name: "", category: "", date: "", status: "ACTIVE" };

export const eventFilters = [
  { name: "name", type: "search", placeholder: "Search by event name...", icon: IconSearch },
  { name: "category", type: "select", all: "All Categories", icon: IconCategory },
  { name: "date", type: "select", all: "All Dates", icon: IconCalendar }
];

export const adminEventFilters = [
  ...eventFilters,
  { name: "status", type: "select", icon: IconArchive }
];

export const bookingFilters = [
  { name: "name", type: "search", icon: IconSearch },
  { name: "category", type: "select", all: "All Categories", icon: IconCategory },
  { name: "ticketType", type: "select", all: "All Ticket Types", icon: IconTicket },
  { name: "date", type: "select", all: "All Dates", icon: IconCalendar }
];

const now = new Date();

export const months = Array.from({ length: 6 }, (_, i) => {
  const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
  const prefix = `${date.getFullYear()}-${monthNames[date.getMonth()].value}`;
  return {
    value: prefix,
    label: `${monthNames[date.getMonth()].label} ${date.getFullYear()}`,
    startDate: `${prefix}-01T00:00:00`,
    endDate: `${prefix}-${new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()}T23:59:59`
  };
});

export const eventOptions = { category: categories, date: months, status: eventStatuses };

export const userFilters = [{ name: "name", type: "search", placeholder: "Search name, email or city...", icon: IconSearch }];