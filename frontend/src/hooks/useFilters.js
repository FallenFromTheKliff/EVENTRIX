import { useState } from "react";

import useDebouncing from "./useDebouncing";
import usePagination from "./usePagination";

import { emptyFilters } from "../utils/filters";

export default function useFilters(bookings) {
  const [filters, setFilters] = useState(emptyFilters);
  const { name, category, ticketType, date, status } = useDebouncing(filters);
  const { setPage, ...pagination } = usePagination(bookings.filter((booking) =>
    booking.eventTitle.toLowerCase().includes(name.trim().toLowerCase()) &&
    (!category || booking.eventCategory === category) &&
    (!ticketType || booking.ticketName === ticketType) &&
    (!date || booking.eventDateTime.startsWith(date)) &&
    (!status || booking.status === status)
  ));

  const handleFilter = ({ target }) => {
    setFilters({ ...filters, [target.name]: target.value });
    setPage(1);
  };

  return { filters, handleFilter, setPage, ...pagination };
}