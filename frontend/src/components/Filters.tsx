import { useEffect, useState } from 'react';
import { CATEGORIES, type EventFilters } from '../api/types';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { FilterKey } from '../hooks/useEventFilters';
import { CATEGORY_STYLES } from '../lib/categories';
import { SelectField, TextField } from './FormField';
import { Modal } from './Modal';
import { Button } from './ui';

interface FiltersProps {
  filters: EventFilters;
  activeCount: number;
  setFilter: (key: FilterKey, value: string) => void;
  clearFilters: () => void;
}

/** Debounced text input: typing updates locally, the URL (and the query) after a pause. */
function DebouncedTextField({
  label,
  value,
  onCommit,
  placeholder,
}: {
  label: string;
  value: string;
  onCommit: (value: string) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState(value);
  const debounced = useDebouncedValue(draft);

  // Follow external changes (Clear button, back/forward navigation) by adjusting state during
  // render. Skip when the URL already holds what was typed, so a trailing space isn't eaten.
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (value !== draft.trim()) setDraft(value);
  }
  useEffect(() => {
    if (debounced.trim() !== value) onCommit(debounced.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the debounced text
  }, [debounced]);

  return (
    <TextField
      label={label}
      type="search"
      value={draft}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value)}
    />
  );
}

function FilterFields({ filters, setFilter, clearFilters, activeCount }: FiltersProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <DebouncedTextField
        label="Event name"
        value={filters.name ?? ''}
        onCommit={(v) => setFilter('name', v)}
        placeholder="e.g. Hamlet"
      />
      <DebouncedTextField
        label="Venue"
        value={filters.venue ?? ''}
        onCommit={(v) => setFilter('venue', v)}
        placeholder="e.g. Arena"
      />
      <SelectField
        label="Category"
        value={filters.category ?? ''}
        onChange={(e) => setFilter('category', e.target.value)}
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {CATEGORY_STYLES[c].label}
          </option>
        ))}
      </SelectField>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Min price"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          value={filters.minPrice ?? ''}
          onChange={(e) => setFilter('minPrice', e.target.value)}
        />
        <TextField
          label="Max price"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          value={filters.maxPrice ?? ''}
          onChange={(e) => setFilter('maxPrice', e.target.value)}
        />
      </div>
      <TextField
        label="From date"
        type="date"
        value={filters.from ?? ''}
        max={filters.to}
        onChange={(e) => setFilter('from', e.target.value)}
      />
      <TextField
        label="To date"
        type="date"
        value={filters.to ?? ''}
        min={filters.from}
        onChange={(e) => setFilter('to', e.target.value)}
      />
      <div className="flex items-end sm:col-span-2 lg:col-span-2">
        <Button variant="ghost" onClick={clearFilters} disabled={activeCount === 0}>
          Clear filters
        </Button>
      </div>
    </div>
  );
}

/** Inline panel from the sm breakpoint up; a bottom-sheet drawer on phones. */
export function Filters(props: FiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <section
        aria-label="Filters"
        className="mb-8 hidden rounded-2xl border border-[#e8dfd4] bg-[#fbfaf6] p-6 shadow-sm sm:block dark:border-ink-200 dark:bg-surface"
      >
        <FilterFields {...props} />
      </section>

      <div className="mb-6 sm:hidden">
        <Button variant="secondary" className="w-full" onClick={() => setDrawerOpen(true)}>
          Filters{props.activeCount > 0 && ` (${props.activeCount})`}
        </Button>
      </div>
      {drawerOpen && (
        <Modal title="Filter events" variant="drawer" onClose={() => setDrawerOpen(false)}>
          <FilterFields {...props} />
          <Button className="mt-6 w-full" onClick={() => setDrawerOpen(false)}>
            Show results
          </Button>
        </Modal>
      )}
    </>
  );
}
