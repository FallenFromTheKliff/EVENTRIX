import { IconCrown, IconTicket } from "@tabler/icons-react";

export const bookingStatuses = {
  PENDING: { label: "Pending Payment", color: "text-yellow-500" },
  PAID: { label: "Successful", color: "text-green-500" },
  PROCESSING: { label: "Pending Cancellation", color: "text-cyan-400" },
  CANCELLED: { label: "Cancelled", color: "text-red-500" },
  COMPLETED: { label: "Completed", color: "text-green-500" },
  REFUNDED: { label: "Refunded", color: "text-gray-400" }
};

export const eventStatuses = [
  { value: "ACTIVE", label: "ACTIVE" },
  { value: "CLOSING", label: "CLOSING" },
  { value: "ARCHIVED", label: "ARCHIVED" }
];

export const statusBadges = {
  ACTIVE: { label: "LIVE", color: "bg-green-500/20 text-green-500" },
  CLOSING: { label: "CLOSING", color: "bg-yellow-500/20 text-yellow-500" },
  ARCHIVED: { label: "CLOSED", color: "bg-red-500/20 text-red-500" }
};

export const ticketBadges = {
  STANDARD: { color: "bg-cyan-500 text-white", icon: IconTicket },
  VIP: { color: "bg-blue-950 text-yellow-400", icon: IconCrown }
};