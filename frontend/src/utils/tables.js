import { columnFacetingFeature, columnFilteringFeature, createFacetedRowModel, createFacetedUniqueValues, createFilteredRowModel, createSortedRowModel, filterFn_equalsString, filterFn_includesString, globalFilteringFeature, rowSortingFeature, sortFn_basic, sortFn_text, tableFeatures } from "@tanstack/react-table";

import { bookingStatuses } from "../data/statcheck";

export const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { equalsString: filterFn_equalsString, includesString: filterFn_includesString },
  sortFns: { basic: sortFn_basic, text: sortFn_text }
});

export const statusOrder = ["PROCESSING", "PAID", "COMPLETED", "REFUNDED", "CANCELLED"];
const picked = { filterFn: "equalsString", enableGlobalFilter: false };

export const bookingTable = [
  { id: "event", header: "Event", accessorKey: "eventTitle", sortFn: "text", meta: { label: "Event, A to Z" } },
  { id: "tickets", header: "Tickets", accessorKey: "quantity", sortFn: "basic", sortDescFirst: true, enableGlobalFilter: false, meta: { label: "Most tickets" } },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    sortFn: (a, b) => statusOrder.indexOf(a.original.status) - statusOrder.indexOf(b.original.status),
    meta: { label: `${bookingStatuses.PROCESSING.label} first` },
    ...picked
  },
  { id: "reference", header: "Reference ID", accessorKey: "bookingReference", sortFn: "text", meta: { label: "Reference ID, A to Z" } },
  { id: "category", accessorKey: "eventCategory", ...picked },
  { id: "ticketType", accessorKey: "ticketName", ...picked },
  { id: "date", accessorFn: ({ eventDateTime }) => eventDateTime.slice(0, 7), ...picked }
];
export const transactionTable = [
  { id: "client", header: "Client", accessorKey: "userName", sortFn: "text", meta: { label: "Client, A to Z" } },
  ...bookingTable,
  { id: "email", accessorKey: "userEmail" }
];
export const cartTable = bookingTable.map((column) => column.id === "status" ? { ...column, enableSorting: false } : column);

export const userTable = [
  { id: "name", header: "USER", accessorKey: "name", sortFn: "text", meta: { label: "Name, A to Z" } },
  { id: "city", header: "Location", accessorFn: ({ city }) => city || undefined, sortFn: "text", sortUndefined: "last", meta: { label: "Location, A to Z" } },
  { id: "createdAt", header: "Member Since", accessorKey: "createdAt", sortFn: "basic", enableGlobalFilter: false, meta: { label: "Oldest members first" } },
  { id: "phoneNumber", header: "Contact No.", accessorKey: "phoneNumber", enableSorting: false, enableGlobalFilter: false },
  { id: "totalBookings", header: "Bookings", accessorKey: "totalBookings", sortFn: "basic", sortDescFirst: true, enableGlobalFilter: false, meta: { label: "Most bookings" } },
  { id: "email", accessorKey: "email" }
];