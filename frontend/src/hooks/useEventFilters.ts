import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES, type Category, type EventFilters } from '../api/types';

export const FILTER_KEYS = [
  'name',
  'venue',
  'category',
  'from',
  'to',
  'minPrice',
  'maxPrice',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

/** Filters live in the URL query string, so they survive reloads and can be shared. */
export function useEventFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo<EventFilters>(() => {
    const out: EventFilters = {};
    for (const key of FILTER_KEYS) {
      const value = params.get(key);
      if (!value) continue;
      if (key === 'category') {
        if ((CATEGORIES as readonly string[]).includes(value)) out.category = value as Category;
      } else {
        out[key] = value;
      }
    }
    return out;
  }, [params]);

  const setFilter = useCallback(
    (key: FilterKey, value: string) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const clearFilters = useCallback(() => setParams({}, { replace: true }), [setParams]);
  const activeCount = Object.keys(filters).length;

  return { filters, setFilter, clearFilters, activeCount };
}
