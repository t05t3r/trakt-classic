import {
  type PageReading,
  toPageReading,
} from '$lib/features/paging/toPageReading.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { map, type Observable } from 'rxjs';

type UsePageReadingParams<E> = {
  // The numbered page's own query, which reads that page alone.
  query: InfiniteQuery<E>;
  page: number;
  replacePage: (page: number) => void;
};

export function usePageReading<E>(
  { query, page, replacePage }: UsePageReadingParams<E>,
): Observable<PageReading<E>> {
  const reading = useInfiniteQuery(query).pipe(
    map((result) =>
      toPageReading({ result, pageOf: ({ pages }) => pages.at(0), page })
    ),
  );

  return withPageClamp({ reading, replacePage });
}
