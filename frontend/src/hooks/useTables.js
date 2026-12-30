import { useState } from "react";
import { useTable } from "@tanstack/react-table";

import useDebouncing from "./useDebouncing";
import usePagination from "./usePagination";

import { features } from "../utils/tables";

export default function useTables(data, columns, start) {
  const [filters, setFilters] = useState({ name: "", ...start });
  const [sorting, setSorting] = useState([]);
  const { name, ...picked } = useDebouncing(filters);
  const table = useTable({
    features,
    data,
    columns,
    globalFilterFn: "includesString",
    getColumnCanGlobalFilter: () => true,
    state: {
      sorting,
      globalFilter: name.trim(),
      columnFilters: Object.entries(picked).filter(([, value]) => value).map(([id, value]) => ({ id, value }))
    },
    onSortingChange: setSorting
  });
  const { setPage, ...pagination } = usePagination(table.getSortedRowModel().rows.map(({ original }) => original));

  return {
    ...pagination,
    setPage,
    filters,
    handleFilter: ({ target }) => {
      setFilters({ ...filters, [target.name]: target.value });
      setPage(1);
    },
    countBy: (id) => table.getColumn(id).getFacetedUniqueValues(),
    sortedBy: sorting[0]?.id ?? "",
    handleSort: (id) => {
      setSorting(id ? [{ id, desc: table.getColumn(id).getFirstSortDir() === "desc" }] : []);
      setPage(1);
    },
    heads: columns.filter(({ header }) => header).map(({ id, header, meta }) => ({
      id,
      label: header,
      sortLabel: table.getColumn(id).getCanSort() && meta?.label,
      sorted: sorting[0]?.id === id && (sorting[0].desc ? "desc" : "asc"),
      onSort: () => {
        table.getColumn(id).toggleSorting();
        setPage(1);
      }
    }))
  };
}