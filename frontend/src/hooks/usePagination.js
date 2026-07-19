// src/hooks/usePagination.js
import { useState, useMemo } from 'react';
import { ITEMS_PER_PAGE } from '../utils/constants';

export function usePagination(items = [], perPage = ITEMS_PER_PAGE) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const safePage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, safePage, perPage]);

  const goToPage = (p) => setPage(Math.max(1, Math.min(p, totalPages)));

  // Reset to page 1 when items change
  const resetPage = () => setPage(1);

  return { page: safePage, totalPages, paginatedItems, goToPage, resetPage };
}
