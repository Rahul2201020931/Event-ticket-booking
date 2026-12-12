import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { getErrorMessage, isUnauthorized } from '../api/client';
import { toast } from './toast';

// Every failed request shows the API's message in a toast. 401s are skipped: the axios
// interceptor already logs the user out and shows a single "session expired" message.
const notify = (error: unknown) => {
  if (!isUnauthorized(error)) toast.error(getErrorMessage(error));
};

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: notify }),
    mutationCache: new MutationCache({ onError: notify }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (count, error) => !isUnauthorized(error) && count < 1,
      },
    },
  });
}
