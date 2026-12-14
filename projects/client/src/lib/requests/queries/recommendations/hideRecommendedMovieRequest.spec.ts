import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { describe, expect, it } from 'vitest';
import { hideRecommendedMovieRequest } from './hideRecommendedMovieRequest.ts';

describeWriteRequest({
  name: 'hideRecommendedMovieRequest',
  request: (options) =>
    hideRecommendedMovieRequest({ slug: 'heretic-2024', ...options }),
  status: 204,
});

describe('hideRecommendedMovieRequest', () => {
  it('should resolve void once the hide lands', async () => {
    await expect(hideRecommendedMovieRequest({ slug: 'heretic-2024' })).resolves
      .toBeUndefined();
  });
});
