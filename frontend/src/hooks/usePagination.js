import { useState } from "react";

import useDebouncing from "./useDebouncing";

export default function usePagination(items, size = 8) {
  const [page, setPage] = useState(1);
  const pages = Math.ceil(items.length / size);
  const last = Math.max(pages, 1);
  const current = Math.min(page, last);
  const shown = Math.min(useDebouncing(current), last);

  return { page: current, shown, pages, setPage, items: items.slice((shown - 1) * size, shown * size) };
}