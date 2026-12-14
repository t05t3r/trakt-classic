import { browser } from '$app/environment';
import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { RATE_LIMITED } from '$lib/utils/requests/RATE_LIMITED.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { time } from '$lib/utils/timing/time.ts';
import {
  BehaviorSubject,
  defer,
  filter,
  fromEvent,
  map,
  merge,
  type Observable,
  of,
  race,
  repeat,
  shareReplay,
  type Subscription,
  take,
  timer,
} from 'rxjs';
import { z } from 'zod';
import { MINUTE } from './_internal/MINUTE.ts';
import { REQUEST_WINDOW_MINUTES } from './REQUEST_WINDOW_MINUTES.ts';
import {
  type RequestEntry,
  toRequestStats,
} from './_internal/toRequestStats.ts';

export type RequestCounts = {
  reads: number;
  writes: number;
  limited: number;
};

export type RequestStats = RequestCounts & {
  // Every minute of the window, oldest first, the current one last.
  minutes: ReadonlyArray<RequestCounts & { start: number }>;
};

type RecordedRequest = {
  method?: string;
  // None when the fetch rejected, so no answer came back.
  status?: number;
};

const KEY_PREFIX = 'trakt-requests:';
const OWN_KEY = `${KEY_PREFIX}${crypto.randomUUID()}`;
const WINDOW = time.minutes(REQUEST_WINDOW_MINUTES);
// Twice the window, so a key another tab wrote to within the window is never removed.
const STALE_AFTER = 2 * WINDOW;
const FLUSH_DELAY = time.seconds(2);

const EntrySchema = z.object({
  at: z.number(),
  write: z.boolean(),
  limited: z.boolean(),
});
const EntriesSchema = z.array(EntrySchema);

const unsaved = new BehaviorSubject<ReadonlyArray<RequestEntry>>([]);
let pendingFlush: Subscription | undefined;

const storedKeys = () =>
  Array.from(
    { length: safeLocalStorage.length },
    (_, index) => safeLocalStorage.key(index),
  ).filter((key): key is string => key?.startsWith(KEY_PREFIX) === true);

const readKey = (key: string): ReadonlyArray<RequestEntry> => {
  const parsed = EntriesSchema.safeParse(
    safeJsonParse<unknown>(safeLocalStorage.getItem(key), null),
  );

  return parsed.success ? parsed.data : [];
};

const readEntries = () => [
  ...storedKeys().flatMap(readKey),
  ...unsaved.value,
];

const isInWindow = (at: number, now: number) => at > now - WINDOW;

function saveOwnKey(now: number) {
  const kept = [...readKey(OWN_KEY), ...unsaved.value]
    .filter(({ at }) => isInWindow(at, now));

  if (kept.length === 0) return safeLocalStorage.removeItem(OWN_KEY);
  safeLocalStorage.setItem(OWN_KEY, JSON.stringify(kept));
}

// Entries are saved oldest first, so the last one is the newest.
const newestAt = (key: string) => {
  const stored = safeJsonParse<unknown>(safeLocalStorage.getItem(key), null);
  const newest = EntrySchema.safeParse(
    Array.isArray(stored) ? stored.at(-1) : null,
  );

  return newest.success ? newest.data.at : Number.NEGATIVE_INFINITY;
};

// A closed tab leaves its key behind, so whichever tab saves next removes it once stale.
function removeStaleKeys(now: number) {
  storedKeys()
    .filter((key) => key !== OWN_KEY && newestAt(key) < now - STALE_AFTER)
    .forEach((key) => safeLocalStorage.removeItem(key));
}

function flush() {
  const now = Date.now();
  pendingFlush = undefined;
  saveOwnKey(now);
  removeStaleKeys(now);
  unsaved.next([]);
}

// Batched, so a burst of requests costs one storage write.
function scheduleFlush() {
  if (pendingFlush) return;

  pendingFlush = race(
    timer(FLUSH_DELAY),
    fromEvent(globalThis, 'pagehide'),
  ).pipe(take(1)).subscribe(flush);
}

export function recordRequest({ method = 'GET', status }: RecordedRequest) {
  if (!browser) return;

  unsaved.next([...unsaved.value, {
    at: Date.now(),
    write: method.toUpperCase() !== 'GET',
    limited: status === RATE_LIMITED,
  }]);
  scheduleFlush();
}

export function clearRequestLog() {
  pendingFlush?.unsubscribe();
  pendingFlush = undefined;
  storedKeys().forEach((key) => safeLocalStorage.removeItem(key));
  unsaved.next([]);
}

export const requestStats: Observable<RequestStats> = browser
  ? defer(() =>
    merge(
      unsaved,
      fromEvent<StorageEvent>(globalThis, 'storage').pipe(
        filter(({ key }) => key === null || key.startsWith(KEY_PREFIX)),
      ),
      // Re-armed from the clock each time, so a late tick never shifts the next one.
      defer(() => timer(MINUTE - Date.now() % MINUTE)).pipe(repeat()),
    ).pipe(
      map(() => toRequestStats({ entries: readEntries(), now: Date.now() })),
    )
  ).pipe(shareReplay({ bufferSize: 1, refCount: true }))
  : of(toRequestStats({ entries: [], now: Date.now() }));
