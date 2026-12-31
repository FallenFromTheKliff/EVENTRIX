import { IconBrandApple, IconBrandFacebook, IconBrandGoogle, IconGenderBigender, IconGenderFemale, IconGenderMale } from "@tabler/icons-react";

export const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
].map((name, i) => ({ value: String(i + 1).padStart(2, "0"), label: name }));

export const genders = [
  { value: "Male", label: "Male", icon: IconGenderMale },
  { value: "Female", label: "Female", icon: IconGenderFemale },
  { value: "Other", label: "Other", icon: IconGenderBigender }
];

export const cities = [
  "Antipolo",
  "Bacolod",
  "Baguio",
  "Batangas City",
  "Butuan",
  "Cagayan de Oro",
  "Caloocan",
  "Cebu City",
  "Davao City",
  "Dumaguete",
  "Iloilo City",
  "Lapu-Lapu",
  "Las Piñas",
  "Legazpi",
  "Makati",
  "Malabon",
  "Mandaluyong",
  "Manila",
  "Muntinlupa",
  "Parañaque",
  "Pasay",
  "Pasig",
  "Quezon City",
  "San Fernando",
  "San Juan",
  "Taguig",
  "Zamboanga City"
].map((name) => ({ value: name, label: name }));

export const categories = ["Concert", "Festival"].map((name) => ({ value: name, label: name }));

export const traits = {
  Positive: ["Unforgettable", "Great Vibes", "Well Organized"],
  Negative: ["Overpriced", "Overcrowded", "Disorganized", "Underwhelming"]
};
export const traitStyle = (trait) => traits.Positive.includes(trait) ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400";

export const ticketNames = ["STANDARD", "VIP"];
export const ticketTypes = ticketNames.map((name) => ({ value: name, label: name }));
export const defaultTicketPrice = 200;
export const defaultTicketQuantity = 1;
export const lowTickets = 20;
export const seatingWords = 4;
export const descriptionLimit = 500;

export const lockDays = 3;
export const times = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
export const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const phonePattern = /^[0-9]{11}$/;

export const steps = ["Introduction", "Venue", "Tickets", "Display"];
export const profileSegments = ["Introduction", "Aesthetics", "Additional Details", "Security"];

export const socials = [
  { color: "text-red-600", icon: IconBrandGoogle },
  { color: "text-blue-600", icon: IconBrandFacebook },
  { color: "text-gray-900", icon: IconBrandApple }
];

export const traitColors = {
  Positive: ["border-green-500 text-green-400", "border-green-500 bg-green-500 text-white"],
  Negative: ["border-red-500 text-red-400", "border-red-500 bg-red-500 text-white"]
};