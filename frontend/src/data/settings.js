import { IconDeviceDesktop, IconLock, IconMoon, IconSun } from "@tabler/icons-react";

export const themes = [
  { value: "dark", label: "Dark", icon: IconMoon, page: "bg-[#3f3f46]", side: "bg-[#18181b]", card: "bg-[#27272a]" },
  { value: "light", label: "Light", icon: IconSun, page: "bg-[#e5e7eb]", side: "bg-white", card: "bg-white" },
  { value: "system", label: "System", icon: IconDeviceDesktop, page: "bg-linear-to-r from-[#3f3f46] from-50% to-[#e5e7eb] to-50%", side: "bg-[#18181b]", card: "bg-gray-400" }
];

export const alerts = [
  { name: "openingReminders", label: "Events close to opening", text: "A reminder one day before an event you have booked" },
  { name: "newEventAlerts", label: "New events", text: "When an ADMIN adds an event" }
];

export const motions = [
  { name: "entrances", label: "Entrances", text: "Pages, cards and charts appearing, leaving or being sorted" },
  { name: "texts", label: "Text", text: "Titles scrambling and numbers rolling" },
  { name: "popups", label: "Pop-ups and Menus", text: "Pop-ups, menus, Notifications and the Receipt" },
  { name: "transitions", label: "Transitions", text: "Posters moving into their event, segments sliding and the calendar zooming" },
  { name: "presses", label: "Hover and Press", text: "Buttons, cards, stars and fields reacting to you, tickets flying into the cart" }
];

export const passwordField = { type: "password", icon: IconLock, autoComplete: "current-password", placeholder: "Enter your current password" };