import { IconAlertTriangle, IconArchive, IconCalendarEvent, IconCash, IconConfetti, IconCrown, IconMicrophone2, IconMoodSad, IconRefresh, IconSparkles, IconStar, IconTicket } from "@tabler/icons-react";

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

export const ticketBadges = {
  STANDARD: { color: "bg-cyan-500 text-white", icon: IconTicket },
  VIP: { color: "bg-blue-950 text-(--color-yellow-400)", icon: IconCrown }
};

export const categoryIcons = { Concert: IconMicrophone2, Festival: IconConfetti };

const bookings = { to: "/bookings", label: "MY BOOKINGS" };
const reception = { to: "/reception", label: "OPEN RECEPTION" };

export const notificationTypes = {
  COMMENT_REMOVED: { icon: IconAlertTriangle, color: "text-yellow-500" },
  CANCELLATION_CONFIRMED: { icon: IconCash, color: "text-green-500", ...bookings },
  CANCELLATION_REJECTED: { icon: IconTicket, color: "text-cyan-400", ...bookings },
  EVENT_CHANGED: { icon: IconCalendarEvent, color: "text-yellow-500", ...bookings },
  EVENT_CLOSING: { icon: IconCash, color: "text-green-500" },
  EVENT_REOPENED: { icon: IconRefresh, color: "text-cyan-400", ...bookings },
  EVENT_OPENING: { icon: IconCalendarEvent, color: "text-cyan-400", ...bookings },
  REFUNDED: { icon: IconCash, color: "text-green-500", ...bookings },
  CANCELLATION_REQUESTED: { icon: IconRefresh, color: "text-cyan-400", to: "/transactions", state: { status: "PROCESSING" }, label: "OPEN TRANSACTIONS" },
  REVIEWS_POSITIVE: { icon: IconStar, color: "text-green-500", ...reception },
  REVIEWS_NEGATIVE: { icon: IconMoodSad, color: "text-red-500", ...reception },
  CLOSING_SOON: { icon: IconArchive, color: "text-red-500", to: "/events", label: "MANAGE EVENTS" },
  NEW_EVENT: { icon: IconSparkles, color: "text-yellow-500", label: "VIEW EVENT" },
  NEW_EVENTS: { icon: IconSparkles, color: "text-yellow-500", to: "/events", label: "VIEW EVENTS" }
};

export const activity = [
  { label: "Over 3 months", color: "bg-cyan-300 text-black", from: 3, to: Infinity },
  { label: "1 to 3 months", color: "bg-cyan-600 text-white", from: 1, to: 3 },
  { label: "Under 1 month", color: "bg-cyan-800 text-white", from: 0, to: 1 }
];