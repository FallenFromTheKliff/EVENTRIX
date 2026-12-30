import { useLocation } from "react-router";

import { bookingFilters } from "../../utils/filters";
import { toMonth } from "../../utils/dates";
import { emptyStyle, messageStyle, titleStyle } from "../../utils/styles";
import { categories, ticketTypes } from "../../data/details";

import useTables from "../../hooks/useTables";

import FilterRow from "../ui/FilterRow";
import Loading from "../ui/Loading";
import Pagination from "../ui/Pagination";
import Popups from "../ui/Popups";
import Reveal from "../ui/Reveal";
import SortPicker from "../ui/SortPicker";
import BookingCard from "./BookingCard";
import BookingHeader from "./BookingHeader";
import StatusRow from "./StatusRow";

const withCounts = (list, counts) => list.map(({ value, label }) => ({ value, label: `${label} (${counts.get(value) ?? 0})` }));

export default function BookingTable({ title, name, placeholder, empty, columns, bookings, loading, error, statuses, admin, children }) {
  const status = useLocation().state?.status ?? "";
  const { filters, handleFilter, countBy, sortedBy, handleSort, heads, page, shown, pages, setPage, items } = useTables(bookings, columns, { category: "", ticketType: "", date: "", status });
  const months = [...new Set([...countBy("date").keys(), filters.date])].filter(Boolean).sort().reverse().map((value) => ({ value, label: toMonth(value) }));
  const options = {
    category: withCounts(categories, countBy("category")),
    ticketType: withCounts(ticketTypes, countBy("ticketType")),
    date: withCounts(months, countBy("date"))
  };

  return (
    <section className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-end gap-x-4">
        <h2 className={`relative ${titleStyle}`}>
          <Reveal variant="type">{title}</Reveal>
        </h2>
        <Reveal variant="slide" className="ml-auto max-sm:order-2 max-sm:mt-3 max-sm:w-full">
          <FilterRow fields={[{ ...bookingFilters[0], placeholder }]} filters={filters} onChange={handleFilter} />
        </Reveal>
        <div className="order-1 h-1 w-full bg-zinc-900 light:bg-zinc-600 2xl:order-2" />
        <Reveal variant="slide" className="order-2 w-full sm:mt-3 2xl:order-1 2xl:mt-0 2xl:w-auto">
          <FilterRow fields={bookingFilters.slice(1)} filters={filters} options={options} onChange={handleFilter} />
        </Reveal>
      </div>
      <div className="mt-4 flex flex-1 flex-col space-y-4 md:space-y-3">
        {statuses && <StatusRow active={filters.status} counts={countBy("status")} onPick={(value) => handleFilter({ target: { name: "status", value } })} />}
        <SortPicker heads={heads} value={sortedBy} all={statuses ? undefined : "Order added"} onChange={handleSort} />
        <Reveal variant="reappear" className="w-full">
          <BookingHeader heads={heads} admin={admin} />
        </Reveal>
        {loading && !bookings.length ? (
          <Loading>{name}</Loading>
        ) : error ? (
          <p className={messageStyle}>{error}</p>
        ) : items.length ? (
          <Popups key={shown} mode="popLayout">
            {items.map((booking, i) => (
              <Reveal
                key={booking.bookingId ?? booking.cartItemId}
                order={i / 2}
                among={items.map(({ bookingId, cartItemId }) => bookingId ?? cartItemId).join()}
                className="w-full"
              >
                <BookingCard booking={booking} admin={admin}>{children(booking)}</BookingCard>
              </Reveal>
            ))}
          </Popups>
        ) : (
          <p className={emptyStyle}>{bookings.length ? `No ${name} match your filters...` : empty}</p>
        )}
        <Pagination page={page} pages={pages} among={items.length} onChange={setPage} className="pt-8 md:pt-4" />
      </div>
    </section>
  )
}