import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { time } from '$lib/utils/timing/time.ts';
import { OwnCommentReactionsMappedMock } from '$mocks/data/users/mapped/OwnCommentReactionsMappedMock.ts';
import { OWN_COMMENT_REACTIONS_URL } from '$mocks/data/users/OWN_COMMENT_REACTIONS_URL.ts';
import { OwnCommentReactionsResponseMock } from '$mocks/data/users/response/OwnCommentReactionsResponseMock.ts';
import { describePageMapping } from '$test/beds/query/describePageMapping.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { renderSnapshot } from '$test/beds/query/renderSnapshot.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { describe, expect, it } from 'vitest';
import { currentUserCommentReactionsQuery } from './currentUserCommentReactionsQuery.ts';

describe('currentUserCommentReactionsQuery', () => {
  describePageMapping({
    url: OWN_COMMENT_REACTIONS_URL,
    response: OwnCommentReactionsResponseMock,
    mapped: OwnCommentReactionsMappedMock,
    pageTwo: currentUserCommentReactionsQuery({ page: 2 }),
  });

  it('should ask for the ids alone, 250 to a page, with the marker of its invalidation', async () => {
    const searches = recordSearches(
      OWN_COMMENT_REACTIONS_URL,
      OwnCommentReactionsResponseMock,
    );

    await readFetchedEntries(currentUserCommentReactionsQuery());

    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      {
        extended: 'min',
        page: '1',
        limit: '250',
        marker: expect.any(String),
      },
    ]);
  });

  it('should read every page as a Snapshot', async () => {
    const [first, second] = OwnCommentReactionsResponseMock;
    serveTwoPages({
      url: OWN_COMMENT_REACTIONS_URL,
      first: [first],
      second: [second],
    });
    const { snapshot } = await renderSnapshot(
      currentUserCommentReactionsQuery(),
      (entries) => entries,
    );

    expect(await readKnown(snapshot)).toEqual(OwnCommentReactionsMappedMock);
  });

  it('should drop a reaction of a kind the app has no emoji for', async () => {
    recordSearches(OWN_COMMENT_REACTIONS_URL, [
      {
        reacted_at: '2025-03-05T00:00:00.000Z',
        reaction: { type: 'confused', emoji: '😕' },
        type: 'comment',
        comment: { id: 1003 },
      },
      ...OwnCommentReactionsResponseMock,
    ]);

    expect(await readFetchedEntries(currentUserCommentReactionsQuery()))
      .toEqual(OwnCommentReactionsMappedMock);
  });

  it('should cache each start page apart', () => {
    expect(currentUserCommentReactionsQuery({ page: 2 }).queryKey)
      .not.toEqual(currentUserCommentReactionsQuery({ page: 1 }).queryKey);
  });

  it('should refetch when the viewer reacts to a comment', async () => {
    const invalidate = await observeInvalidation(() =>
      useInfiniteQuery(currentUserCommentReactionsQuery())
    );

    expect(await invalidate(InvalidateAction.Reacted)).toEqual([
      'GET /users/reactions/comments',
    ]);
  });

  it('should stay fresh for twelve hours', () => {
    expect(currentUserCommentReactionsQuery().staleTime)
      .toBe(time.hours(12));
  });
});
