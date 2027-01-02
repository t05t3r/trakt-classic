import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { currentUserLikedListsQuery } from '$lib/features/auth/queries/currentUserLikedListsQuery.ts';
import { LIKED_MEDIA_LIST } from '$mocks/data/lists/LIKED_MEDIA_LIST.ts';
import { LIST_LIKE_URL } from '$mocks/data/lists/LIST_LIKE_URL.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { LIKED_LISTS_URL } from '$mocks/data/users/LIKED_LISTS_URL.ts';
import { LikedListsResponseMock } from '$mocks/data/users/response/LikedListsResponseMock.ts';
import { describeKeptWrite } from '$test/beds/media-actions/describeKeptWrite.ts';
import { renderListLike } from '$test/beds/media-actions/renderListLike.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { toastTexts } from '$test/beds/feedback/toastTexts.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { serveLikedLists } from '$test/beds/request/serveLikedLists.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { resetListLikeCounts } from '../resetListLikeCounts.ts';
import { useListLike } from './useListLike.ts';
import { usePersonalLists } from './usePersonalLists.ts';

const UNLIKED_LIST = PERSONAL_MEDIA_LIST;

describe('store: useListLike', () => {
  it('should read a List the viewer likes as liked', async () => {
    const { isLiked } = await renderListLike(LIKED_MEDIA_LIST);

    expect(await firstValueFrom(isLiked)).toBe(true);
  });

  it('should read a List the viewer does not like as not liked', async () => {
    const { isLiked } = await renderListLike(UNLIKED_LIST);

    expect(await firstValueFrom(isLiked)).toBe(false);
  });

  it.each([
    { failed: 'its first page', serve: () => failOnce(LIKED_LISTS_URL) },
    {
      failed: 'a next page',
      serve: () =>
        serveTwoPages({
          url: LIKED_LISTS_URL,
          first: LikedListsResponseMock,
          second: notFound,
        }),
    },
  ])(
    'should read the liked state as not known, and its read as failed, once $failed of the liked Lists read fails',
    async ({ serve }) => {
      serve();
      const { isLiked, isReadFailed } = await renderListLike(UNLIKED_LIST);

      expect(await firstValueFrom(isLiked)).toBeUndefined();
      expect(await firstValueFrom(isReadFailed)).toBe(true);
    },
  );

  it('should refetch the liked Lists read, with no write and no count step, on a press while that read has failed', async () => {
    failOnce(LIKED_LISTS_URL);
    const writes = recordWrites();
    const { like, likeCount, waitForQueriesIdle } = await renderListLike(
      UNLIKED_LIST,
      801,
    );

    const requests = await captureRequests(async () => {
      expect(await like()).toBe(false);
      await waitForQueriesIdle();
    }, { pathIncludes: '/likes/lists' });

    expect(requests).toEqual(['GET /users/me/likes/lists']);
    expect(await firstValueFrom(likeCount)).toBe(801);
    await waitNegativeClaim();
    expect(writes).toEqual([]);
  });

  it('should read the liked state as not known, not failed, while that refetch runs, and like once it lands', async () => {
    failOnce(LIKED_LISTS_URL);
    const { like, isLiked, isReadFailed, waitForQueriesIdle } =
      await renderListLike(UNLIKED_LIST);
    const refetch = holdRequest({ method: 'get', url: LIKED_LISTS_URL });

    await like();
    await refetch.requested;
    const whileRefetching = [
      await firstValueFrom(isLiked),
      await firstValueFrom(isReadFailed),
    ];
    refetch.release();
    await waitForQueriesIdle();

    expect(whileRefetching).toEqual([undefined, false]);
    expect(await firstValueFrom(isLiked)).toBe(false);
    expect(await like()).toBe(true);
  });

  it.each(
    [
      { press: 'like', list: UNLIKED_LIST },
      { press: 'unlike', list: LIKED_MEDIA_LIST },
    ] as const,
  )(
    'should refuse a $press, with no write and no count step, while the liked Lists read is not known',
    async ({ press, list }) => {
      const known = holdRequest({ method: 'get', url: LIKED_LISTS_URL });
      const writes = recordWrites();
      const store = await renderStore(() =>
        useListLike({ id: list.id, likeCount: new BehaviorSubject(801) })
      );
      collectDistinctStates(store.isLiked);
      await known.requested;

      const landed = await store[press]();

      expect(landed).toBe(false);
      expect(await firstValueFrom(store.isLiked)).toBeUndefined();
      expect(await firstValueFrom(store.likeCount)).toBe(801);
      known.release();
      await readKnown(store.isLiked);
      await waitNegativeClaim();
      expect(writes).toEqual([]);
    },
  );

  it('should show the like while its request is in flight', async () => {
    const { like, isLiked, isUpdating } = await renderListLike(UNLIKED_LIST);
    const write = holdRequest({ method: 'post', url: LIST_LIKE_URL });

    const liking = like();
    await write.requested;
    const inFlight = [
      await firstValueFrom(isLiked),
      await firstValueFrom(isUpdating),
    ];
    write.release();
    await liking;

    expect(inFlight).toEqual([true, true]);
    expect(await firstValueFrom(isUpdating)).toBe(false);
  });

  it('should keep the like shown until the liked Lists read lands', async () => {
    const { like, isLiked } = await renderListLike(UNLIKED_LIST);
    const states = collectDistinctStates(isLiked);
    serveLikedLists({ added: UNLIKED_LIST.id });
    const refetch = holdRequest({ method: 'get', url: LIKED_LISTS_URL });

    const liking = like();
    await refetch.requested;
    const whileRefetching = await firstValueFrom(isLiked);
    refetch.release();
    await liking;

    expect(whileRefetching).toBe(true);
    expect(states).toEqual([false, true]);
  });

  it('should show the unlike of a List liked before the session', async () => {
    const { unlike, isLiked } = await renderListLike(LIKED_MEDIA_LIST);
    const write = holdRequest({ method: 'delete', url: LIST_LIKE_URL });

    const unliking = unlike();
    await write.requested;
    const inFlight = await firstValueFrom(isLiked);
    write.release();
    await unliking;

    expect(inFlight).toBe(false);
  });

  it("should post the like and refetch the liked Lists and the viewer's own Lists", async () => {
    const { like, isLiked, personalLists, waitForQueriesIdle } =
      await renderStore(
        () => ({
          ...useListLike({
            id: UNLIKED_LIST.id,
            likeCount: new BehaviorSubject(UNLIKED_LIST.likeCount),
          }),
          personalLists: usePersonalLists().status,
          waitForQueriesIdle: useWaitForQueriesIdle(),
        }),
      );
    collectDistinctStates(isLiked);
    collectDistinctStates(personalLists);
    await waitForQueriesIdle();

    const requests = await captureRequests(() => like(), {
      pathIncludes: '/',
    });

    expect(requests).toEqual([
      `POST /lists/${UNLIKED_LIST.id}/like`,
      'GET /users/me/likes/lists',
      'GET /users/me/lists',
    ]);
  });

  it('should keep the like shown, not updating, when the liked Lists refetch fails', async () => {
    const { like, isLiked, isUpdating } = await renderListLike(UNLIKED_LIST);
    failOnce(LIKED_LISTS_URL);

    await like();

    expect(await firstValueFrom(isLiked)).toBe(true);
    expect(await firstValueFrom(isUpdating)).toBe(false);
    expect(toastTexts()).toEqual([]);
  });

  describeKeptWrite({
    name: 'an unlike whose refetch fails',
    store: () => {
      const { isLiked, isUpdating, like, unlike } = useListLike({
        id: LIKED_MEDIA_LIST.id,
        likeCount: new BehaviorSubject(LIKED_MEDIA_LIST.likeCount),
      });
      return { value: isLiked, isUpdating, write: unlike, rewrite: like };
    },
    reader: currentUserLikedListsQuery().queryKey,
    refetchUrl: LIKED_LISTS_URL,
    invalidation: InvalidateAction.List.Like,
    rewriteUrl: LIST_LIKE_URL,
    values: { before: true, written: false, rewritten: true },
  });

  describe('like count', () => {
    it('should show the read count before any press', async () => {
      const { likeCount } = await renderListLike(UNLIKED_LIST, 801);

      expect(await firstValueFrom(likeCount)).toBe(801);
    });

    it('should count a like while the read still lags at the count it read', async () => {
      const { like, likeCount } = await renderListLike(UNLIKED_LIST, 801);

      await like();

      expect(await firstValueFrom(likeCount)).toBe(802);
    });

    it('should count the like from the moment of the press', async () => {
      const { like, likeCount } = await renderListLike(UNLIKED_LIST, 801);
      const write = holdRequest({ method: 'post', url: LIST_LIKE_URL });

      const liking = like();
      await write.requested;
      const inFlight = await firstValueFrom(likeCount);
      write.release();
      await liking;

      expect(inFlight).toBe(802);
    });

    it('should trust the read once it moves off the count it read', async () => {
      const { like, likeCount, readCount } = await renderListLike(
        UNLIKED_LIST,
        801,
      );
      const shown = collectDistinctStates(likeCount);

      await like();
      readCount.next(802);
      readCount.next(805);

      expect(shown).toEqual([801, 802, 805]);
    });

    it('should count an unlike of a List liked before the session', async () => {
      const { unlike, likeCount } = await renderListLike(LIKED_MEDIA_LIST, 801);

      await unlike();

      expect(await firstValueFrom(likeCount)).toBe(800);
    });

    it('should count an unlike no lower than 0 when the read lags at 0', async () => {
      const { unlike, likeCount } = await renderListLike(LIKED_MEDIA_LIST, 0);

      await unlike();

      expect(await firstValueFrom(likeCount)).toBe(0);
    });

    it('should step each press from the count shown', async () => {
      const { like, unlike, likeCount } = await renderListLike(
        UNLIKED_LIST,
        801,
      );

      await like();
      await unlike();

      expect(await firstValueFrom(likeCount)).toBe(801);
    });

    it('should show one count in two stores of the same List', async () => {
      const readCount = new BehaviorSubject(801);
      serveLikedLists({ added: UNLIKED_LIST.id });
      const { first, second, waitForQueriesIdle } = await renderStore(() => ({
        first: useListLike({ id: UNLIKED_LIST.id, likeCount: readCount }),
        second: useListLike({ id: UNLIKED_LIST.id, likeCount: readCount }),
        waitForQueriesIdle: useWaitForQueriesIdle(),
      }));
      collectDistinctStates(first.isLiked);
      await waitForQueriesIdle();

      await first.like();

      expect(await firstValueFrom(second.likeCount)).toBe(802);
      expect(await firstValueFrom(second.isLiked)).toBe(true);
    });

    it('should run a second press only once the first has settled', async () => {
      const { like, unlike, isLiked, likeCount } = await renderListLike(
        UNLIKED_LIST,
        801,
      );
      serveLikedLists({ added: UNLIKED_LIST.id });
      const writes = recordWrites();

      const liking = like();
      await unlike();
      await liking;

      expect(writes).toEqual([`POST /lists/${UNLIKED_LIST.id}/like`]);
      expect(await firstValueFrom(isLiked)).toBe(true);
      expect(await firstValueFrom(likeCount)).toBe(802);
    });

    it('should restore the count it replaced, with the failure toast, when a write fails', async () => {
      const { like, unlike, isLiked, likeCount } = await renderListLike(
        UNLIKED_LIST,
        801,
      );
      serveLikedLists({ added: UNLIKED_LIST.id });
      await like();
      server.use(
        http.delete(
          LIST_LIKE_URL,
          () => new HttpResponse(null, { status: 500 }),
        ),
      );

      await unlike();

      expect(await firstValueFrom(isLiked)).toBe(true);
      expect(await firstValueFrom(likeCount)).toBe(802);
      expect(toastTexts()).toEqual([FAILED_WRITE_TOAST]);
    });

    it('should put back no count when a write fails after the counts were reset', async () => {
      const { like, unlike, likeCount } = await renderListLike(
        UNLIKED_LIST,
        801,
      );
      serveLikedLists({ added: UNLIKED_LIST.id });
      await like();
      const write = holdRequest({
        method: 'delete',
        url: LIST_LIKE_URL,
        answer: () => new HttpResponse(null, { status: 500 }),
      });

      const unliking = unlike();
      await write.requested;
      resetListLikeCounts();
      write.release();

      expect(await unliking).toBe(false);
      expect(await firstValueFrom(likeCount)).toBe(801);
    });
  });
});
