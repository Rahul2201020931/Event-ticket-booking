import type { Category } from '../api/types';

interface CategoryStyle {
  label: string;
  /** Badge: dark text on a pale tint keeps contrast above 4.5:1. */
  badge: string;
  /** Card header gradient + pattern colour. */
  header: string;
}

export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  concert: {
    label: 'Concert',
    badge: 'bg-fuchsia-100 text-fuchsia-800 ring-fuchsia-200',
    header: 'from-fuchsia-600 via-rose-500 to-ember-400',
  },
  conference: {
    label: 'Conference',
    badge: 'bg-sky-100 text-sky-800 ring-sky-200',
    header: 'from-sky-700 via-sky-500 to-cyan-400',
  },
  sports: {
    label: 'Sports',
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    header: 'from-emerald-700 via-emerald-500 to-lime-400',
  },
  theatre: {
    label: 'Theatre',
    badge: 'bg-violet-100 text-violet-800 ring-violet-200',
    header: 'from-violet-800 via-purple-600 to-amber-400',
  },
};
