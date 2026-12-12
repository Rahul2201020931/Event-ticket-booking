import type { Category } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { cx } from '../lib/cx';

export function CategoryBadge({ category, className }: { category: Category; className?: string }) {
  const style = CATEGORY_STYLES[category];
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        style.badge,
        className,
      )}
    >
      {style.label}
    </span>
  );
}
