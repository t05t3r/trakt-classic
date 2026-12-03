import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { WatchlistPreviewMappedMock } from '$mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { WatchlistPreviewResponseMock } from '$mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { UnairedSeasonWatchlistResponseMock } from '$mocks/data/users/response/UnairedSeasonWatchlistResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToListItems } from './mapToListItems.ts';

describe('mapToListItems', () => {
  it('should map movie, show, season and episode rows in rank order', () => {
    expect(mapToListItems(WatchlistPreviewResponseMock))
      .toEqual(WatchlistPreviewMappedMock);
  });

  it('should read a season with a null air date as aired at no known date', () => {
    expect(mapToListItems(UnairedSeasonWatchlistResponseMock)).toEqual([
      expect.objectContaining({
        entry: expect.objectContaining({
          season: expect.objectContaining({ airDate: MAX_DATE }),
        }),
      }),
    ]);
  });

  it('should drop a genre the API schema lacks from its movies and shows, keeping the known ones', () => {
    const movieRow = WatchlistPreviewResponseMock.at(0);
    const showRow = WatchlistPreviewResponseMock.at(2);
    const rows = [
      {
        ...movieRow,
        movie: { ...movieRow?.movie, genres: ['history', 'tv-movie'] },
      },
      { ...showRow, show: { ...showRow?.show, genres: ['tv-movie', 'drama'] } },
    ];

    expect(mapToListItems(rows)).toEqual([
      expect.objectContaining({
        type: 'movie',
        entry: expect.objectContaining({ genres: ['history'] }),
      }),
      expect.objectContaining({
        type: 'show',
        entry: expect.objectContaining({ genres: ['drama'] }),
      }),
    ]);
  });
});
