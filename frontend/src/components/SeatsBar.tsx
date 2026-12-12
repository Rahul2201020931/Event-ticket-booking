import type { EventItem } from '../api/types';
import { seatLevel } from '../lib/eventRules';
import { cx } from '../lib/cx';

const BAR = { plenty: 'bg-emerald-500', low: 'bg-amber-500', none: 'bg-red-600' };
const TEXT = {
  plenty: 'text-ink-500',
  low: 'text-amber-800 dark:text-amber-400',
  none: 'text-red-700 dark:text-red-400',
};

export function SeatsBar({ event }: { event: Pick<EventItem, 'seatsAvailable' | 'totalSeats'> }) {
  const level = seatLevel(event);
  const percent =
    event.totalSeats > 0 ? Math.round((event.seatsAvailable / event.totalSeats) * 100) : 0;
  const label =
    level === 'none' ? 'Sold out' : `${event.seatsAvailable} of ${event.totalSeats} seats left`;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className={cx('font-medium', TEXT[level])}>{label}</span>
        {level === 'low' && (
          <span className="text-xs font-semibold text-amber-800 dark:text-amber-400">
            Selling fast
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label="Seats left"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 overflow-hidden rounded-full bg-ink-100"
      >
        <div
          className={cx('h-full rounded-full transition-[width]', BAR[level])}
          style={{ width: `${level === 'none' ? 100 : Math.max(percent, 3)}%` }}
        />
      </div>
    </div>
  );
}
