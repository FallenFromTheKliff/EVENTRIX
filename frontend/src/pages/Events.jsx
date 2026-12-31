import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../store/pick";
import { useAuth } from "../store/useAuth";
import { useEvents } from "../store/useEvents";

import { emptyStyle, messageStyle, titleStyle } from "../utils/styles";
import { adminEventFilters, eventFilters, eventOptions } from "../utils/filters";
import { isClosed, isSoldOut } from "../utils/tickets";

import useDebouncing from "../hooks/useDebouncing";
import usePagination from "../hooks/usePagination";

import EventBrowser from "../components/events/EventBrowser";
import EventCard from "../components/events/EventCard";
import Popups from "../components/ui/Popups";
import Loading from "../components/ui/Loading";
import Reveal from "../components/ui/Reveal";
import FilterRow from "../components/ui/FilterRow";
import Pagination from "../components/ui/Pagination";

const { handleFilter, refreshEvents } = useEvents.getState();

export default function Events() {
  const role = useAuth(({ user }) => user?.role);
  const { events, eventsLoading, eventsError, filters, favoritesOnly } = useEvents(useShallow(pick("events", "filters", "favoritesOnly")));
  const debouncedFilters = useDebouncing(filters);
  const debouncedFavorites = useDebouncing(favoritesOnly);
  const sortedEvents = role === "ADMIN" ? events : role === "USER" ? events.toSorted((a, b) => isClosed(a) - isClosed(b)) : events.filter((event) => !isClosed(event) && !isSoldOut(event));
  const { page, shown, pages, setPage, items } = usePagination(debouncedFavorites ? sortedEvents.filter(({ liked }) => liked) : sortedEvents);
  const fields = role === "ADMIN" ? adminEventFilters : eventFilters;

  useEffect(() => {
    refreshEvents();
  }, [debouncedFilters]);

  const handleChange = (e) => {
    handleFilter(e);
    setPage(1);
  };

  const list = (
    <>
      {eventsLoading && !events.length ? (
        <Loading>events</Loading>
      ) : eventsError ? (
        <p className={messageStyle}>{eventsError}</p>
      ) : pages > 0 ? (
        <div className="grid gap-8 mt-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <Popups key={`${shown}-${debouncedFavorites}`} mode="popLayout">
            {items.map((event, i) => (
              <Reveal key={event.eventId} order={i} among={items.length} className="h-full">
                <EventCard event={event} role={role} />
              </Reveal>
            ))}
          </Popups>
        </div>
      ) : (
        <p className={emptyStyle}>
          {favoritesOnly
            ? "You haven't favorited any events yet..."
            : filters.name.trim() || filters.category || filters.date || filters.status !== "ACTIVE"
              ? "No events match your filters..."
              : role === "ADMIN"
                ? "You should start adding events to kick things off!"
                : "It seems there are no events available..."}
        </p>
      )}
      <Pagination page={page} pages={pages} among={items.length} onChange={setPage} className="pt-6" />
    </>
  );

  if (!role) return <EventBrowser count={sortedEvents.length} filters={filters} onChange={handleChange}>{list}</EventBrowser>;

  return (
    <div className="flex flex-1 flex-col">
      <title>Events | EVENTRIX</title>
      <div className="flex flex-wrap items-end gap-x-4">
        <h2 className={`relative ${titleStyle}`}>
          <Reveal variant="type">{role === "ADMIN" ? "Manage Events" : "Events"}</Reveal>
        </h2>
        <Reveal variant="slide" className="ml-auto max-sm:order-2 max-sm:mt-3 max-sm:w-full">
          <FilterRow fields={fields.filter(({ type }) => type === "search")} filters={filters} options={eventOptions} onChange={handleChange} />
        </Reveal>
        <div className="order-1 h-1 w-full bg-zinc-900 light:bg-zinc-600 2xl:order-2" />
        <Reveal variant="slide" className="order-2 w-full sm:mt-3 2xl:order-1 2xl:mt-0 2xl:w-auto">
          <FilterRow fields={fields.filter(({ type }) => type !== "search")} filters={filters} options={eventOptions} onChange={handleChange} />
        </Reveal>
      </div>
      {list}
    </div>
  );
}