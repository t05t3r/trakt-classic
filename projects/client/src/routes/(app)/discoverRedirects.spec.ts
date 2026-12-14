import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { describe, expect, it } from 'vitest';
import { load as moviesFavorited } from './movies/favorited/+page.ts';
import { load as movies } from './movies/+page.ts';
import { load as moviesWatched } from './movies/watched/+page.ts';
import { load as showsFavorited } from './shows/favorited/+page.ts';
import { load as shows } from './shows/+page.ts';
import { load as showsWatched } from './shows/watched/+page.ts';

// Each route types its own event, so a row binds its load to an event of that type.
function boundTo<E>(load: (event: E) => unknown) {
  return (url: string) => mockLoadEvent({ load, params: {}, url });
}

describe('load: discover redirects', () => {
  it.each([
    { path: '/shows', bind: boundTo(shows), target: '/shows/trending' },
    { path: '/movies', bind: boundTo(movies), target: '/movies/trending' },
    {
      path: '/shows/watched',
      bind: boundTo(showsWatched),
      target: '/shows/watched/weekly',
    },
    {
      path: '/movies/watched',
      bind: boundTo(moviesWatched),
      target: '/movies/watched/weekly',
    },
    {
      path: '/shows/favorited',
      bind: boundTo(showsFavorited),
      target: '/shows/favorited/weekly',
    },
    {
      path: '/movies/favorited',
      bind: boundTo(moviesFavorited),
      target: '/movies/favorited/weekly',
    },
  ])(
    'should redirect $path to $target, keeping the search',
    ({ path, bind, target }) => {
      const { event, run } = bind(
        `http://localhost${path}?hide=watched&page=2`,
      );

      expect(run).toThrow(
        expect.objectContaining({
          status: 307,
          location: `${target}?hide=watched&page=2`,
        }),
      );
      expect(event.trackedUrlReads).toEqual([]);
    },
  );
});
