import type {
  RequestCounts,
  RequestStats,
} from '$lib/features/request-stats/requestLog.ts';
import { MINUTE } from './MINUTE.ts';
import { REQUEST_WINDOW_MINUTES } from '$lib/features/request-stats/REQUEST_WINDOW_MINUTES.ts';
import { sum } from '$lib/utils/number/sum.ts';

export type RequestEntry = {
  at: number;
  write: boolean;
  limited: boolean;
};

type ToRequestStatsParams = {
  entries: ReadonlyArray<RequestEntry>;
  now: number;
};

function countOf(entries: ReadonlyArray<RequestEntry>): RequestCounts {
  return {
    reads: entries.filter(({ write }) => !write).length,
    writes: entries.filter(({ write }) => write).length,
    limited: entries.filter(({ limited }) => limited).length,
  };
}

function minuteStarts(now: number): ReadonlyArray<number> {
  const current = Math.floor(now / MINUTE) * MINUTE;

  return Array.from(
    { length: REQUEST_WINDOW_MINUTES },
    (_, index) => current - (REQUEST_WINDOW_MINUTES - 1 - index) * MINUTE,
  );
}

export function toRequestStats(
  { entries, now }: ToRequestStatsParams,
): RequestStats {
  const minutes = minuteStarts(now).map((start) => ({
    start,
    ...countOf(
      entries.filter(({ at }) => at >= start && at < start + MINUTE),
    ),
  }));

  return {
    reads: sum(minutes.map(({ reads }) => reads)),
    writes: sum(minutes.map(({ writes }) => writes)),
    limited: sum(minutes.map(({ limited }) => limited)),
    minutes,
  };
}
