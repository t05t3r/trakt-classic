import {
  pagedResponse,
  type PagedResponseParams,
} from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { readSettled } from '$test/beds/store/readSettled.ts';
import type { Observable } from 'rxjs';
import { expect } from 'vitest';

type ExpectListsCountProps =
  & Required<Pick<PagedResponseParams, 'body' | 'itemCount'>>
  & {
    url: string;
    useCount: () => Observable<number | undefined>;
  };

export async function expectListsCount(
  { url, body, itemCount, useCount }: ExpectListsCountProps,
): Promise<void> {
  const searches = recordSearches(
    url,
    () => pagedResponse({ body, itemCount }),
  );

  expect(await readSettled(useCount)).toBe(itemCount);
  // Every GET also carries the query's invalidation `marker`.
  expect(searches.map((search) => Object.fromEntries(search))).toEqual([
    expect.objectContaining({ limit: '30', page: '1' }),
  ]);
}
