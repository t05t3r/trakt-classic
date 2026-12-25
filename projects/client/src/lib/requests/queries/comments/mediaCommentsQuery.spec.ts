import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';
import { HERETIC_COMMENTS_TARGET } from '$mocks/data/comments/HERETIC_COMMENTS_TARGET.ts';
import { SILO_COMMENTS_TARGET } from '$mocks/data/comments/SILO_COMMENTS_TARGET.ts';
import { SILO_EPISODE_COMMENTS_TARGET } from '$mocks/data/comments/SILO_EPISODE_COMMENTS_TARGET.ts';
import { SILO_SEASON_COMMENTS_TARGET } from '$mocks/data/comments/SILO_SEASON_COMMENTS_TARGET.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '$mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { SILO_COMMENTS_URL } from '$mocks/data/shows/SILO_COMMENTS_URL.ts';
import { SILO_EPISODE_COMMENTS_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENTS_URL.ts';
import { SILO_SEASON_COMMENTS_URL } from '$mocks/data/shows/SILO_SEASON_COMMENTS_URL.ts';
import { MovieHereticCommentsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticCommentsMappedMock.ts';
import { MovieHereticCommentsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticCommentsResponseMock.ts';
import { ShowSiloCommentsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloCommentsMappedMock.ts';
import { ShowSiloCommentsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloCommentsResponseMock.ts';
import { describeCommentsQuery } from '$test/beds/query/describeCommentsQuery.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { idsOf } from '$test/beds/store/idsOf.ts';
import { describe, expect, it } from 'vitest';
import { mediaCommentsQuery } from './mediaCommentsQuery.ts';

type CommentsOfParams = {
  target?: DirectCommentTarget;
  sort?: CommentSortType;
  language?: CommentLanguage;
  page?: number;
};

const commentsOf = ({
  target = HERETIC_COMMENTS_TARGET,
  sort = 'likes',
  language = 'all',
  page,
}: CommentsOfParams = {}) =>
  mediaCommentsQuery({ target, sort, language, page, limit: 10 });

const keyOf = (params?: CommentsOfParams) => commentsOf(params).queryKey;

describeCommentsQuery({
  name: 'mediaCommentsQuery: movie',
  subject: 'a movie',
  query: () => commentsOf({ target: HERETIC_COMMENTS_TARGET }),
  url: HERETIC_COMMENTS_LIKES_URL,
  response: MovieHereticCommentsResponseMock,
  mapped: MovieHereticCommentsMappedMock,
});

describeCommentsQuery({
  name: 'mediaCommentsQuery: show',
  subject: 'a show',
  query: () => commentsOf({ target: SILO_COMMENTS_TARGET }),
  url: `${SILO_COMMENTS_URL}/likes`,
  response: ShowSiloCommentsResponseMock,
  mapped: ShowSiloCommentsMappedMock,
});

describeCommentsQuery({
  name: 'mediaCommentsQuery: season',
  subject: 'a season',
  query: () => commentsOf({ target: SILO_SEASON_COMMENTS_TARGET }),
  url: `${SILO_SEASON_COMMENTS_URL}/likes`,
  response: ShowSiloCommentsResponseMock,
  mapped: ShowSiloCommentsMappedMock,
});

describeCommentsQuery({
  name: 'mediaCommentsQuery: episode',
  subject: 'an episode',
  query: () => commentsOf({ target: SILO_EPISODE_COMMENTS_TARGET }),
  url: `${SILO_EPISODE_COMMENTS_URL}/likes`,
  response: ShowSiloCommentsResponseMock,
  mapped: ShowSiloCommentsMappedMock,
});

describe('mediaCommentsQuery', () => {
  it.each(
    [
      'newest',
      'oldest',
      'likes',
      'replies',
      'highest',
      'lowest',
      'plays',
    ] as const,
  )('should read the order %s from its own route', async (sort) => {
    const requests = await captureRequests(
      () => readFetchedEntries(commentsOf({ sort })),
      { pathIncludes: '/comments/' },
    );

    expect(requests).toEqual([`GET /movies/heretic-2024/comments/${sort}`]);
  });

  it('should ask for the comments of one language', async () => {
    const searches = recordSearches(HERETIC_COMMENTS_LIKES_URL, []);

    await readFetchedEntries(commentsOf({ language: 'de' }));

    expect(searches.map((search) => search.get('language'))).toEqual(['de']);
  });

  it('should cache two languages, two orders and two pages apart', () => {
    expect(keyOf({ language: 'de' })).not.toEqual(keyOf());
    expect(keyOf({ sort: 'plays' })).not.toEqual(keyOf());
    expect(keyOf({ page: 2 })).not.toEqual(keyOf());
  });

  it('should cache a movie and a show of one slug apart', () => {
    expect(keyOf({ target: { type: 'movie', slug: 'silo' } }))
      .not.toEqual(keyOf({ target: SILO_COMMENTS_TARGET }));
  });

  it('should share the entry of page one with a read that names no page', () => {
    expect(keyOf({ page: 1 })).toEqual(keyOf());
  });

  it('should read a comment whose author has a title the SDK lacks', async () => {
    const comment = commentResponse({ id: 1 });
    recordSearches(HERETIC_COMMENTS_LIKES_URL, [
      { ...comment, user: { ...comment.user, vip_veteran_title: 'pro' } },
    ]);

    expect(idsOf(await readFetchedEntries(commentsOf()) ?? [])).toEqual([1]);
  });

  it('should drop a comment it cannot read and keep the rest of the page', async () => {
    recordSearches(HERETIC_COMMENTS_LIKES_URL, [
      commentResponse({ id: 1 }),
      { ...commentResponse({ id: 2 }), user: null },
      commentResponse({ id: 3 }),
    ]);

    expect(idsOf(await readFetchedEntries(commentsOf()) ?? [])).toEqual([1, 3]);
  });
});
