import { createQueryClient } from '$lib/features/query/createQueryClient.ts';
import { fetchPageQuery } from '$lib/features/query/fetchPageQuery.ts';
import { REPLIED_COMMENT_ID } from '$mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_URL } from '$mocks/data/comments/REPLIED_COMMENT_URL.ts';
import { MovieHereticCommentsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticCommentsMappedMock.ts';
import { MovieHereticCommentsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticCommentsResponseMock.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { commentQuery } from './commentQuery.ts';

const readComment = () =>
  readFetchedData(commentQuery({ id: REPLIED_COMMENT_ID }));

const pageStatus = () =>
  httpErrorStatus(() =>
    fetchPageQuery({
      queryClient: createQueryClient({ retryDelay: 0 }),
      query: commentQuery({ id: REPLIED_COMMENT_ID }),
    })
  );

describe('commentQuery', () => {
  it('should read one comment with its reactions', async () => {
    recordSearches(REPLIED_COMMENT_URL, MovieHereticCommentsResponseMock.at(0));

    expect(await readComment()).toEqual(MovieHereticCommentsMappedMock.at(0));
  });

  it('should ask for the images and the reactions, with no marker', async () => {
    const searches = recordSearches(
      REPLIED_COMMENT_URL,
      commentResponse({ id: REPLIED_COMMENT_ID }),
    );

    await readComment();

    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      { extended: 'images,reactions' },
    ]);
  });

  it('should cache two comments apart', () => {
    expect(commentQuery({ id: 1 }).queryKey)
      .not.toEqual(commentQuery({ id: 2 }).queryKey);
  });

  it('should give the not-found page for a comment that is gone', async () => {
    recordSearches(REPLIED_COMMENT_URL, notFound);

    expect(await pageStatus()).toBe(404);
  });

  it('should give the error page for a comment it cannot read', async () => {
    recordSearches(REPLIED_COMMENT_URL, {
      ...commentResponse({ id: REPLIED_COMMENT_ID }),
      user: null,
    });

    expect(await pageStatus()).toBe(500);
  });
});
