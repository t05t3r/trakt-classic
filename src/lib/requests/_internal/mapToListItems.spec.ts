import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { WatchlistPreviewMappedMock } from '#mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { WatchlistPreviewResponseMock } from '#mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { WATCHLIST_MOVIE_ROW } from '#mocks/data/sync/WATCHLIST_MOVIE_ROW.ts';
import { WATCHLIST_SHOW_ROW } from '#mocks/data/sync/WATCHLIST_SHOW_ROW.ts';
import { UnairedSeasonWatchlistResponseMock } from '#mocks/data/users/response/UnairedSeasonWatchlistResponseMock.ts';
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

  it('should read no genres from a show whose genres are null', () => {
    const row = {
      ...WATCHLIST_SHOW_ROW,
      show: { ...WATCHLIST_SHOW_ROW.show, genres: null },
    };

    expect(mapToListItems([row])).toEqual([
      expect.objectContaining({
        entry: expect.objectContaining({ genres: [] }),
      }),
    ]);
  });

  it('should drop a genre the API schema lacks from its movies and shows, keeping the known ones', () => {
    const rows = [
      {
        ...WATCHLIST_MOVIE_ROW,
        movie: {
          ...WATCHLIST_MOVIE_ROW.movie,
          genres: ['history', 'tv-movie'],
        },
      },
      {
        ...WATCHLIST_SHOW_ROW,
        show: { ...WATCHLIST_SHOW_ROW.show, genres: ['tv-movie', 'drama'] },
      },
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
