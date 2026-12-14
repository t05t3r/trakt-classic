import { expireSession } from '$lib/features/auth/sessionExpired.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { recommendedMoviesQuery } from '$lib/requests/queries/recommendations/recommendedMoviesQuery.ts';
import { recommendedShowsQuery } from '$lib/requests/queries/recommendations/recommendedShowsQuery.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { toastTexts } from '$test/beds/feedback/toastTexts.ts';
import { waitForSuccess } from '$test/beds/query/waitForSuccess.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { HERETIC_HIDE_TARGET } from '$mocks/data/media-actions/HERETIC_HIDE_TARGET.ts';
import { SILO_HIDE_TARGET } from '$mocks/data/media-actions/SILO_HIDE_TARGET.ts';
import { RECOMMENDED_SHOWS_URL } from '$mocks/data/recommendations/RECOMMENDED_SHOWS_URL.ts';
import { SILO_HIDE_URL } from '$mocks/data/recommendations/SILO_HIDE_URL.ts';
import { SILO_HIDE_WRITE } from '$mocks/data/recommendations/SILO_HIDE_WRITE.ts';
import { HERETIC_HIDE_WRITE } from '$mocks/data/recommendations/HERETIC_HIDE_WRITE.ts';
import { server } from '$mocks/server.ts';
import { holdHide } from '$test/beds/request/holdHide.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it, onTestFinished } from 'vitest';
import { useHideRecommendation } from './useHideRecommendation.ts';

// Both lists stay observed, so an invalidation refetches the one it names.
async function renderWithRecommendations() {
  const store = await renderStore(() => ({
    ...useHideRecommendation(),
    ...useInvalidator(),
    shows: useQuery(recommendedShowsQuery({ limit: 12 })),
    movies: useQuery(recommendedMoviesQuery({ limit: 12 })),
  }));
  const loaded = [store.shows, store.movies].map((query) => {
    const subscription = query.subscribe();
    onTestFinished(() => subscription.unsubscribe());
    return waitForSuccess(query);
  });
  await Promise.all(loaded);

  return store;
}

describe('store: useHideRecommendation', () => {
  it('should read the title as hidden at once, while its hide is in flight', async () => {
    const request = holdHide(SILO_HIDE_URL);
    const { hide, isHidden } = await renderStore(useHideRecommendation);

    const hiding = hide(SILO_HIDE_TARGET);
    const isHiddenAtOnce = await firstValueFrom(isHidden);
    await request.requested;
    const isHiddenInFlight = await firstValueFrom(isHidden);
    request.release();
    await hiding;

    expect([
      isHiddenAtOnce(SILO_HIDE_TARGET),
      isHiddenInFlight(SILO_HIDE_TARGET),
    ])
      .toEqual([true, true]);
    expect(isHiddenInFlight(HERETIC_HIDE_TARGET)).toBe(false);
  });

  it.each([
    {
      target: SILO_HIDE_TARGET,
      requests: [
        SILO_HIDE_WRITE,
        'GET /shows/recommendations',
      ],
    },
    {
      target: HERETIC_HIDE_TARGET,
      requests: [
        HERETIC_HIDE_WRITE,
        'GET /movies/recommendations',
      ],
    },
  ])(
    'should keep the $target.type hidden and refetch only its recommendations once the hide lands',
    async ({ target, requests }) => {
      const { hide, isHidden } = await renderWithRecommendations();

      expect(await captureRequests(() => hide(target))).toEqual(requests);
      expect((await firstValueFrom(isHidden))(target)).toBe(true);
    },
  );

  it('should keep the title hidden when the refetch after its hide fails', async () => {
    const { hide, isHidden } = await renderWithRecommendations();
    failOnce(RECOMMENDED_SHOWS_URL);

    expect(await hide(SILO_HIDE_TARGET)).toBe(true);
    expect((await firstValueFrom(isHidden))(SILO_HIDE_TARGET)).toBe(true);
  });

  it('should show the title again and the error toast when the hide fails', async () => {
    server.use(
      http.delete(SILO_HIDE_URL, () => new HttpResponse(null, { status: 500 })),
    );
    const { hide, isHidden } = await renderStore(useHideRecommendation);

    expect(await hide(SILO_HIDE_TARGET)).toBe(false);

    expect((await firstValueFrom(isHidden))(SILO_HIDE_TARGET)).toBe(false);
    expect(toastTexts()).toEqual([FAILED_WRITE_TOAST]);
  });

  it('should show the title again with no toast after an expired Session', async () => {
    const { hide, isHidden } = await renderStore(useHideRecommendation);
    expireSession();

    await hide(SILO_HIDE_TARGET);

    expect((await firstValueFrom(isHidden))(SILO_HIDE_TARGET)).toBe(false);
    expect(toastTexts()).toEqual([]);
  });

  it('should keep the title hidden while a refetch serves it again during the hide', async () => {
    const request = holdHide(SILO_HIDE_URL);
    const { hide, isHidden, invalidate } = await renderWithRecommendations();

    const hiding = hide(SILO_HIDE_TARGET);
    await request.requested;
    const refetch = await captureRequests(() =>
      invalidate(InvalidateAction.Watchlisted('show'))
    );
    const isHiddenAfterRefetch = await firstValueFrom(isHidden);
    request.release();
    await hiding;

    expect(refetch).toEqual(['GET /shows/recommendations']);
    expect(isHiddenAfterRefetch(SILO_HIDE_TARGET)).toBe(true);
  });

  it('should send no second hide for a title whose hide is in flight', async () => {
    const request = holdHide(SILO_HIDE_URL);
    const { hide } = await renderStore(useHideRecommendation);

    const standAt = fixNow();

    const requests = await captureRequests(async () => {
      const first = hide(SILO_HIDE_TARGET);
      standAt(500);
      await hide(SILO_HIDE_TARGET);
      await request.requested;
      request.release();
      await first;
    });

    expect(requests).toEqual([SILO_HIDE_WRITE]);
  });

  describe('the window after an accepted Hide', () => {
    it('should ignore a Hide 499 ms after the last accepted one, sending no request', async () => {
      const standAt = fixNow();
      const writes = recordWrites();
      const { hide, isHidden } = await renderStore(useHideRecommendation);
      await hide(SILO_HIDE_TARGET);

      standAt(499);
      const accepted = await hide(HERETIC_HIDE_TARGET);
      await waitNegativeClaim();

      expect(accepted).toBe(false);
      expect(writes).toEqual([SILO_HIDE_WRITE]);
      expect((await firstValueFrom(isHidden))(HERETIC_HIDE_TARGET)).toBe(false);
      expect(toastTexts()).toEqual([]);
    });

    it('should accept a Hide 500 ms after the last accepted one', async () => {
      const standAt = fixNow();
      const writes = recordWrites();
      const { hide } = await renderStore(useHideRecommendation);
      await hide(SILO_HIDE_TARGET);

      standAt(500);

      expect(await hide(HERETIC_HIDE_TARGET)).toBe(true);
      expect(writes).toEqual([SILO_HIDE_WRITE, HERETIC_HIDE_WRITE]);
    });

    it('should measure the window from the last accepted Hide, not an ignored one', async () => {
      const standAt = fixNow();
      const writes = recordWrites();
      const { hide } = await renderStore(useHideRecommendation);
      await hide(SILO_HIDE_TARGET);

      standAt(400);
      const ignored = await hide(HERETIC_HIDE_TARGET);
      standAt(500);
      const accepted = await hide(HERETIC_HIDE_TARGET);

      expect([ignored, accepted]).toEqual([false, true]);
      expect(writes).toEqual([SILO_HIDE_WRITE, HERETIC_HIDE_WRITE]);
    });

    it('should share one window between every instance', async () => {
      const standAt = fixNow();
      const writes = recordWrites();
      const first = await renderStore(useHideRecommendation);
      const second = await renderStore(useHideRecommendation);
      await first.hide(SILO_HIDE_TARGET);

      standAt(499);
      const accepted = await second.hide(HERETIC_HIDE_TARGET);
      await waitNegativeClaim();

      expect(accepted).toBe(false);
      expect(writes).toEqual([SILO_HIDE_WRITE]);
    });
  });
});
