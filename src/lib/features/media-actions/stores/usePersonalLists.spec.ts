import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import { useInvalidator } from '#lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { LIST_RESPONSE } from '#mocks/data/users/LIST_RESPONSE.ts';
import { LISTS_URL } from '#mocks/data/users/LISTS_URL.ts';
import { SECOND_LIST_RESPONSE } from '#mocks/data/users/SECOND_LIST_RESPONSE.ts';
import { WATCH_NEXT_LIST_RESPONSE } from '#mocks/data/users/WATCH_NEXT_LIST_RESPONSE.ts';
import { PersonalListsMappedMock } from '#mocks/data/users/mapped/PersonalListsMappedMock.ts';
import { PersonalListsResponseMock } from '#mocks/data/users/response/PersonalListsResponseMock.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { serveTwoPages } from '#test/beds/request/serveTwoPages.ts';
import { kindsOf } from '#test/beds/query/kindsOf.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { filter, firstValueFrom, map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { usePersonalLists } from './usePersonalLists.ts';

type Lists = ReadonlyArray<MediaListSummary>;

// A fetch-state change emits a new status over the same Lists.
const listsOf = (status: SectionStatus<Lists>) =>
  status.kind === 'ready' ? status.data : undefined;

const toNames = (lists: Lists | undefined) => lists?.map(({ name }) => name);

describe('store: usePersonalLists', () => {
  it('should read as loading while the first page loads', async () => {
    holdRequest({ method: 'get', url: LISTS_URL });
    const { status } = await renderStore(() => usePersonalLists());

    expect(await firstValueFrom(status)).toEqual(LOADING_STATUS);
  });

  it('should read the lists as ready', async () => {
    const { status } = await renderStore(() => usePersonalLists());

    expect((await nextOf(status, 'ready')).data).toEqual(PersonalListsMappedMock);
  });

  it('should read no lists as empty', async () => {
    servePaged({ url: LISTS_URL, body: [] });
    const { status } = await renderStore(() => usePersonalLists());

    expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
  });

  it('should read a failed read as error, and its retry as loading, then ready', async () => {
    failOnce(LISTS_URL);
    const { status } = await renderStore(() => usePersonalLists());
    const kinds = kindsOf(status);

    const failed = await nextOf(status, 'error');
    failed.retry();
    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual(PersonalListsMappedMock);
    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
  });

  it('should ask for the lists in rank order, 100 to a page', async () => {
    const searches = recordSearches(LISTS_URL, () =>
      pagedResponse({ body: PersonalListsResponseMock }),
    );
    const { status } = await renderStore(() => usePersonalLists());

    await nextOf(status, 'ready');

    expect(
      searches.map((search) => [
        search.get('sort_by'),
        search.get('sort_how'),
        search.get('limit'),
      ]),
    ).toEqual([['rank', 'asc', '100']]);
  });

  it('should read every page in the order the API returns', async () => {
    serveTwoPages({
      url: LISTS_URL,
      first: [WATCH_NEXT_LIST_RESPONSE],
      second: [LIST_RESPONSE],
    });
    const { status } = await renderStore(() => usePersonalLists());

    expect(toNames((await nextOf(status, 'ready')).data)).toEqual([
      'Watch next',
      'My personal list',
    ]);
  });

  it('should keep the lists it has while a refetch loads a further page', async () => {
    const { status, invalidate } = await renderStore(() => ({
      ...usePersonalLists(),
      ...useInvalidator(),
    }));
    const states = collectDistinctStates(status.pipe(map(listsOf)));
    await nextOf(status, 'ready');
    const secondPage = holdResponse(() =>
      pagedResponse({
        body: [SECOND_LIST_RESPONSE],
        page: 2,
        pageCount: 2,
      }),
    );
    serveTwoPages({
      url: LISTS_URL,
      first: [WATCH_NEXT_LIST_RESPONSE],
      second: secondPage.answer,
    });

    const invalidation = invalidate(InvalidateAction.Listed);
    await secondPage.requested;
    const whileFetching = await firstValueFrom(status);
    secondPage.release();
    await invalidation;
    const refetched = await firstValueFrom(
      status.pipe(
        map(listsOf),
        filter((lists) => lists?.length === 2),
      ),
    );

    expect(toNames(listsOf(whileFetching))).toEqual(['My personal list']);
    expect(toNames(refetched)).toEqual(['Watch next', 'Rewatch']);
    expect(states.map(toNames)).toEqual([
      undefined,
      ['My personal list'],
      ['Watch next', 'Rewatch'],
    ]);
  });
});
