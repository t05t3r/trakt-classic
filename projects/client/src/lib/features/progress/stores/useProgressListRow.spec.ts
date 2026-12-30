import type { ProgressListFilter } from '$lib/features/lists/ProgressListFilter.ts';
import { FOREIGN_LIST_BY_ID } from '$mocks/data/lists/FOREIGN_LIST_BY_ID.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { OFFICIAL_LIST } from '$mocks/data/lists/OFFICIAL_LIST.ts';
import { SHARED_LIST_BY_ID } from '$mocks/data/lists/SHARED_LIST_BY_ID.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { SHARED_MEDIA_LIST } from '$mocks/data/users/SHARED_MEDIA_LIST.ts';
import { readSettled } from '$test/beds/store/readSettled.ts';
import { readsAfterParamsChange } from '$test/beds/store/readsAfterParamsChange.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { filter, firstValueFrom, type Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import {
  type ProgressListRow,
  useProgressListRow,
} from './useProgressListRow.ts';

const readRow = (list: ProgressListFilter) =>
  readSettled(() => useProgressListRow(valueObservable(list)));

const named = (
  row: Observable<ProgressListRow | undefined>,
  name: string,
) => firstValueFrom(row.pipe(filter((read) => read?.name === name)));

const thumbsOf = (row: Awaited<ReturnType<typeof readRow>>) =>
  row?.posters?.map((poster) => poster.url.thumb);

describe('store: useProgressListRow', () => {
  it.each(
    [
      {
        kind: 'personal',
        list: FOREIGN_LIST_BY_ID,
        summary: ForeignListSummaryMappedMock,
      },
      {
        kind: 'shared private',
        list: SHARED_LIST_BY_ID,
        summary: SHARED_MEDIA_LIST,
      },
      {
        kind: 'official',
        list: OFFICIAL_LIST,
        summary: OfficialListSummaryMappedMock,
      },
    ] as const,
  )(
    "should read a $kind List's name, owner, count and posters from its summary",
    async ({ list, summary }) => {
      expect(await readRow(list)).toEqual({
        name: summary.name,
        user: summary.user,
        count: summary.count,
        posters: summary.posters,
      });
    },
  );

  it("should read the watchlist under its title, the viewer's, with its count and fan", async () => {
    const row = await readRow('watchlist');

    expect(row?.name).toBe('Watchlist');
    expect(row?.user).toEqual(ExtendedUserSettingsMappedMock);
    // A movie, a show, a season and an episode.
    expect(row?.count).toBe(4);
    expect(thumbsOf(row)?.at(0))
      .toBe('/img/movies/000/259/852/posters/thumb/edaa502030.jpg.webp');
  });

  it('should read the favorites under their title', async () => {
    const row = await readRow('favorites');

    expect(row?.name).toBe('Favorites');
    expect(row?.user).toEqual(ExtendedUserSettingsMappedMock);
  });

  it("should not show the last List's summary once the filter moves to another", async () => {
    const reads = await readsAfterParamsChange<
      ProgressListFilter,
      Observable<ProgressListRow | undefined>,
      ProgressListRow | undefined
    >({
      from: FOREIGN_LIST_BY_ID,
      to: OFFICIAL_LIST,
      store: useProgressListRow,
      pick: (row) => row,
      loadedFrom: (row) => named(row, ForeignListSummaryMappedMock.name),
      loadedTo: (row) => named(row, OfficialListSummaryMappedMock.name),
    });

    expect(reads.map((read) => read?.name)).not.toContain(
      ForeignListSummaryMappedMock.name,
    );
    expect(reads.at(-1)?.name).toBe(OfficialListSummaryMappedMock.name);
  });
});
