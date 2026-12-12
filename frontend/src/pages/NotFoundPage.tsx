import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui';

export function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      description="That page doesn't exist, or it moved."
      action={
        <Link to="/" className="font-semibold text-ember-700 dark:text-ember-400 hover:underline">
          Back to events
        </Link>
      }
    />
  );
}
