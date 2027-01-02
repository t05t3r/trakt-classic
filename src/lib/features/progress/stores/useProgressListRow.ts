import { useUser } from '#lib/features/auth/stores/useUser.ts';
import type { ListOwnerProps } from '#lib/features/lists/components/ListOwnerProps.ts';
import type { ProgressListFilter } from '#lib/features/lists/ProgressListFilter.ts';
import { useBuiltInListRows } from '#lib/features/lists/stores/useBuiltInListRows.ts';
import { toBuiltInListRow } from '#lib/features/lists/toBuiltInListRow.ts';
import { useQuery } from '#lib/features/query/useQuery.ts';
import { isListRef } from '#lib/requests/models/isListRef.ts';
import type { ListRef } from '#lib/requests/models/ListRef.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { listSummaryQuery } from '#lib/requests/queries/lists/listSummaryQuery.ts';
import { combineLatest, filter, map, type Observable, switchMap } from 'rxjs';

export type ProgressListRow = Readonly<{
  name: string;
  user: ListOwnerProps['user'];
  // Either is undefined until its read lands; the count is null once it failed.
  count?: number | null;
  posters?: MediaListSummary['posters'];
}>;

// A filter names a personal List by its numeric id, as it does an official one.
const isSummaryOf = (list: ListRef, summary: MediaListSummary) =>
  String(summary.id) === (list.kind === 'official' ? String(list.id) : list.slug);

// Undefined until the list's name and owner are known.
export function useProgressListRow(
  list$: Observable<ProgressListFilter>,
): Observable<ProgressListRow | undefined> {
  const { settings } = useUser();
  // Each read starts only once a list of its kind subscribes to it.
  const builtIns = useBuiltInListRows();
  const summary = useQuery(
    list$.pipe(
      filter(isListRef),
      map((list) => listSummaryQuery({ list })),
    ),
  ).pipe(map((result) => result.data));

  return list$.pipe(
    switchMap((list): Observable<ProgressListRow | undefined> => {
      if (isListRef(list)) {
        // The summary replays the last List's read until it reads this one.
        return summary.pipe(
          map((data) =>
            data && isSummaryOf(list, data)
              ? {
                  name: data.name,
                  user: data.user,
                  count: data.count,
                  posters: data.posters,
                }
              : undefined,
          ),
        );
      }

      return combineLatest([settings, builtIns[list]]).pipe(
        map(([user, row]) => user && toBuiltInListRow({ key: list, user, row })),
      );
    }),
  );
}
