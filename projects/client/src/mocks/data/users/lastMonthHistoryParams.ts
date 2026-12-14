import type { ShowActivityHistoryParams } from '$lib/requests/queries/users/showActivityHistoryQuery.ts';
import { time } from '$lib/utils/timing/time.ts';

// The month up to the call, built per call so each test reads its own now.
export const lastMonthHistoryParams = (): ShowActivityHistoryParams => ({
  slug: 'me',
  startDate: new Date(Date.now() - time.months(1)),
  endDate: new Date(),
  limit: 10,
});
