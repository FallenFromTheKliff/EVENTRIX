const minute = 60000;
const hour = 60 * minute;
const day = 24 * hour;
export const toIso = (year, month, day = 1) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
const toLocal = (date) => new Date(date.getTime() - date.getTimezoneOffset() * minute).toISOString().slice(0, 16);

export const today = () => toLocal(new Date()).slice(0, 10);
export const toDate = (value, dateStyle = "full") => new Date(value).toLocaleDateString("en-US", { dateStyle });
export const toMonth = (value) => new Date(`${value}-01T00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });
export const toTime = (value) => value ? new Date(value).toLocaleTimeString("en-US", { timeStyle: "short" }) : "TBA";
export const isUpcoming = (value) => new Date(value) > new Date();
export const isSameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
export const startsWithin = (dateTime, showTime, days = 0) => Boolean(dateTime) && new Date(`${dateTime}T${showTime || "23:59"}`) - new Date() < days * day;
export const doorsOpenAt = (dateTime, showTime) => dateTime && showTime ? toLocal(new Date(new Date(`${dateTime}T${showTime}`).getTime() - 2 * hour)) : "";
export const dateTaken = (dateTime, takenDates) => Boolean(dateTime) && takenDates.some((taken) => Math.abs(new Date(dateTime) - new Date(taken)) <= day);

export const timeAgo = (value, now) => {
  const passed = Math.max(0, now - new Date(value));
  if (passed < minute) return "Just now";

  const [size, unit] = [[day, "day"], [hour, "hour"], [minute, "minute"]].find(([size]) => passed >= size);
  const count = Math.floor(passed / size);
  return count > 6 && unit === "day" ? toDate(value, "long") : `${count} ${unit}${count > 1 ? "s" : ""} ago`;
};
export const timeLeft = (deadline, now) => {
  const left = Math.max(0, new Date(deadline) - now);
  const days = Math.floor(left / day);
  const hours = Math.floor((left % day) / hour);
  return days ? `${days}d ${hours}h` : `${hours}h ${Math.floor((left % hour) / minute)}m`;
};
export const minutesLeft = (value, now) => Math.min(60, Math.ceil((new Date(value).getTime() + hour - now) / minute));
export const thisWeek = () => {
  const now = new Date();
  return Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7 + i));
};
export const monthsSince = (value) => (new Date() - new Date(value)) / (30 * day);