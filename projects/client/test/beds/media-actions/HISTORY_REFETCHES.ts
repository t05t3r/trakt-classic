import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { holdHistoryRefetch } from './holdHistoryRefetch.ts';

type Refetch = Omit<Parameters<typeof holdHistoryRefetch>[0], 'answer'>;

// Both read the history as not known; each leaves the page in the state `when` names.
export const HISTORY_REFETCHES = [
  { when: 'while the history refetches', refetch: holdHistoryRefetch },
  {
    when: 'once a history refetch has failed',
    refetch: async (params: Refetch) => {
      const settle = await holdHistoryRefetch({ ...params, answer: notFound });
      await settle();
      await waitNegativeClaim();
    },
  },
] as const;
