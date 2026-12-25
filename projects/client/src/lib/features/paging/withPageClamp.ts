import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  distinctUntilChanged,
  filter,
  ignoreElements,
  map,
  merge,
  type Observable,
  shareReplay,
  tap,
} from 'rxjs';

type PagedReadingLike = Readonly<{
  status: SectionStatus<unknown>;
  pages: Readonly<{ current: number; total: number | undefined }>;
}>;

type WithPageClampParams<R> = {
  reading: Observable<R>;
  replacePage: (page: number) => void;
};

type Clamped<R> = Readonly<{
  reading: R;
  // The page to replace a page past the last with; undefined for any other page.
  replacement: number | undefined;
}>;

function toClamped<R extends PagedReadingLike>(reading: R): Clamped<R> {
  const { current, total } = reading.pages;
  if (total === undefined || current <= total) {
    return { reading, replacement: undefined };
  }

  // The replace is on its way, so what the page past the last answers is no reading.
  return {
    reading: { ...reading, status: LOADING_STATUS },
    replacement: total,
  };
}

export function withPageClamp<R extends PagedReadingLike>(
  { reading, replacePage }: WithPageClampParams<R>,
): Observable<R> {
  const clamped = reading.pipe(map(toClamped), multicast());
  const clampPage = clamped.pipe(
    map(({ replacement }) => replacement),
    distinctUntilChanged(),
    filter((page): page is number => page !== undefined),
    tap((page) => replacePage(page)),
    ignoreElements(),
  );

  // The clamp leaves with the last reader, so a replaced view's late count rewrites no URL.
  return merge(clamped.pipe(map(({ reading }) => reading)), clampPage).pipe(
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}
