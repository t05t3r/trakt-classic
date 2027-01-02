import { useWaitForUnobserved } from '#test/beds/query/useWaitForUnobserved.ts';
import { fakeReadGrace } from '#test/beds/store/fakeReadGrace.ts';
import type { QueryFilters } from '@tanstack/query-core';
import type { Unsubscribable } from 'rxjs';

// Reads the test bed's QueryClient, so call it inside the render factory.
export function useLeaveRead() {
  const waitForUnobserved = useWaitForUnobserved();

  return async (read: Unsubscribable, filters: QueryFilters): Promise<void> => {
    const { passReadGrace } = fakeReadGrace();
    read.unsubscribe();
    await passReadGrace();
    await waitForUnobserved(filters);
  };
}
