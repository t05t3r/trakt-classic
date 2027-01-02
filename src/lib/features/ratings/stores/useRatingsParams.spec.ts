import { goto } from '$app/navigation';
import { page } from '$app/state';
import type { RatingFilter } from '#lib/features/media-actions/RATING_VALUES.ts';
import type { RatingsTypeFilter } from '#lib/features/ratings/RATINGS_TYPES.ts';
import { RATINGS_ROUTE } from '#mocks/data/navigation/RATINGS_ROUTE.ts';
import { SHOW_ROUTE } from '#mocks/data/navigation/SHOW_ROUTE.ts';
import { RATINGS_PATH } from '#mocks/data/users/RATINGS_PATH.ts';
import { REPAGING_CHANGES } from '#test/beds/filters/REPAGING_CHANGES.ts';
import { withEyeStates } from '#test/beds/filters/withEyeStates.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followPushes } from '#test/beds/url/followPushes.ts';
import { lastPush } from '#test/beds/url/lastPush.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import { BehaviorSubject, firstValueFrom, type Observable } from 'rxjs';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { useRatingsParams } from './useRatingsParams.ts';

function renderParams(filters = '') {
  return renderStore(() => useRatingsParams(valueObservable(filters)));
}

describe('store: useRatingsParams', () => {
  describe('type and rating', () => {
    it('should type both slots as their filters', () => {
      expectTypeOf(useRatingsParams).returns.toHaveProperty('type')
        .toEqualTypeOf<Observable<RatingsTypeFilter>>();
      expectTypeOf(useRatingsParams).returns.toHaveProperty('rating')
        .toEqualTypeOf<Observable<RatingFilter>>();
    });

    it.each([
      { filters: '', type: 'all', rating: 'all' },
      { filters: 'movies/all', type: 'movies', rating: 'all' },
      { filters: 'all/8', type: 'all', rating: '8' },
      { filters: 'all/added', type: 'all', rating: 'all' },
      { filters: 'seasons/10/added/asc', type: 'seasons', rating: '10' },
      { filters: 'films/11', type: 'all', rating: 'all' },
    ])(
      'should read "$filters" as $type and $rating',
      async ({ filters, type, rating }) => {
        openAt(RATINGS_PATH);
        const params = await renderParams(filters);

        expect(await readKnown(params.type)).toBe(type);
        expect(await readKnown(params.rating)).toBe(rating);
      },
    );

    it('should follow the route while the store lives', async () => {
      openAt(RATINGS_PATH);
      const filters = new BehaviorSubject('movies');
      const params = await renderStore(() => useRatingsParams(filters));
      const types = collectStates(params.type);
      const ratings = collectStates(params.rating);

      filters.next('movies/8');
      filters.next('shows/8');
      filters.next('shows/8/added');
      filters.next('');

      expect(types).toEqual(['movies', 'shows', 'all']);
      expect(ratings).toEqual(['all', '8', 'all']);
    });
  });

  describe('setType', () => {
    it('should keep the current rating, drop the page and keep the rest', async () => {
      openAt(`${RATINGS_PATH}/all/8?hide=watched&page=4`);
      const { setType } = await renderParams('all/8');

      await setType('movies');

      expect(lastPush()).toBe(`${RATINGS_PATH}/movies/8?hide=watched`);
    });

    it('should write all in the rating slot when no rating is set', async () => {
      openAt(RATINGS_PATH);
      const { setType } = await renderParams();

      await setType('shows');

      expect(lastPush()).toBe(`${RATINGS_PATH}/shows/all`);
    });

    it('should push the bare path for all with no rating set', async () => {
      openAt(`${RATINGS_PATH}/shows/all?page=2&fade=watched`);
      const { setType } = await renderParams('shows/all');

      await setType('all');

      expect(lastPush()).toBe(`${RATINGS_PATH}?fade=watched`);
    });

    it('should read the rating the route holds at the call', async () => {
      openAt(RATINGS_PATH);
      const filters = new BehaviorSubject('all/8');
      const { setType } = await renderStore(() => useRatingsParams(filters));

      filters.next('all/3');
      await setType('episodes');

      expect(lastPush()).toBe(`${RATINGS_PATH}/episodes/3`);
    });
  });

  describe('setRating', () => {
    it('should keep the current type, drop the page and keep the rest', async () => {
      openAt(`${RATINGS_PATH}/movies/all?fade=watched&page=4`);
      const { setRating } = await renderParams('movies/all');

      await setRating('8');

      expect(lastPush()).toBe(`${RATINGS_PATH}/movies/8?fade=watched`);
    });

    it('should write all in the type slot when no type is set', async () => {
      openAt(RATINGS_PATH);
      const { setRating } = await renderParams();

      await setRating('10');

      expect(lastPush()).toBe(`${RATINGS_PATH}/all/10`);
    });

    it('should push the bare path for all with no type set', async () => {
      openAt(`${RATINGS_PATH}/all/8?page=2`);
      const { setRating } = await renderParams('all/8');

      await setRating('all');

      expect(lastPush()).toBe(RATINGS_PATH);
    });

    it('should read the type the route holds at the call', async () => {
      openAt(RATINGS_PATH);
      const filters = new BehaviorSubject('movies');
      const { setRating } = await renderStore(() => useRatingsParams(filters));

      filters.next('shows/8');
      await setRating('2');

      expect(lastPush()).toBe(`${RATINGS_PATH}/shows/2`);
    });
  });

  describe('pushes in a row', () => {
    it('should keep both slots of two presses made before the first lands', async () => {
      const { route, pushes } = followPushes(RATINGS_PATH);
      const { setType, setRating } = await renderStore(() =>
        useRatingsParams(route)
      );

      await Promise.all([setType('movies'), setRating('8')]);

      expect(pushes()).toEqual([
        `${RATINGS_PATH}/movies/all`,
        `${RATINGS_PATH}/movies/8`,
      ]);
    });

    it('should drop a press made during another navigation that lands on another route', async () => {
      page.route.id = RATINGS_ROUTE;
      openAt(RATINGS_PATH);
      const { setType } = await renderParams();
      const navigation = startNavigation();

      const pushed = setType('movies');
      page.route.id = SHOW_ROUTE;
      navigation.land();
      await pushed;
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
    });
  });

  describe('states', () => {
    it('should read every eye state the URL holds', async () => {
      openAt(`${RATINGS_PATH}?fade=watched&hide=dropped`);
      const params = await renderParams();

      expect(await firstValueFrom(params.states)).toEqual({
        watched: 'fade',
        dropped: 'hide',
      });
    });

    it('should read ?hide=watched as Watched hidden', async () => {
      openAt(`${RATINGS_PATH}?hide=watched`);
      const params = await renderParams();

      expect(await firstValueFrom(params.states)).toEqual({
        watched: 'hide',
      });
    });

    it('should read the hidden states apart, each of them a change of the rows', async () => {
      openAt(`${RATINGS_PATH}?fade=watched&hide=dropped,rated`);
      const params = await renderParams();

      expect(await readKnown(params.hidden)).toEqual({
        dropped: 'hide',
        rated: 'hide',
      });
    });

    it.each(REPAGING_CHANGES)(
      'should replace $search with $next in one replace on $change',
      async ({ search, to, next }) => {
        openAt(`${RATINGS_PATH}/movies/8${search}`);
        const { setStates } = await renderParams('movies/8');

        await setStates(withEyeStates(to));

        expectOneReplace();
        expect(lastReplace()).toBe(`${RATINGS_PATH}/movies/8${next}`);
      },
    );
  });

  describe('terms', () => {
    it('should read ?terms=silo as the term', async () => {
      openAt(`${RATINGS_PATH}?terms=silo`);
      const { terms } = await renderParams();

      expect(await readKnown(terms.term)).toBe('silo');
    });

    it('should replace the term, dropping the page and keeping the rest', async () => {
      openAt(`${RATINGS_PATH}/movies/8?hide=watched&page=4`);
      const { terms } = await renderParams('movies/8');

      await terms.set('silo');

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${RATINGS_PATH}/movies/8?hide=watched&terms=silo`,
      );
    });

    it('should keep the term through a change of the type and the rating', async () => {
      openAt(`${RATINGS_PATH}/all/8?terms=silo&page=4`);
      const { setType, setRating } = await renderParams('all/8');

      await setType('shows');
      expect(lastPush()).toBe(`${RATINGS_PATH}/shows/8?terms=silo`);

      await setRating('10');
      expect(lastPush()).toBe(`${RATINGS_PATH}/all/10?terms=silo`);
    });
  });

  describe('page', () => {
    it('should read ?page=4 as page 4', async () => {
      openAt(`${RATINGS_PATH}?page=4`);
      const params = await renderParams();

      expect(await readKnown(params.page)).toBe(4);
    });

    it('should replace the page and keep the rest', async () => {
      openAt(`${RATINGS_PATH}/all/8?hide=watched&page=4`);
      const { replacePage } = await renderParams('all/8');

      await replacePage(2);

      expectOneReplace();
      expect(lastReplace()).toBe(`${RATINGS_PATH}/all/8?hide=watched&page=2`);
    });
  });
});
