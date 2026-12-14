import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { describe, expect, it } from 'vitest';
import { hideRecommendedShowRequest } from './hideRecommendedShowRequest.ts';

describeWriteRequest({
  name: 'hideRecommendedShowRequest',
  request: (options) =>
    hideRecommendedShowRequest({ slug: 'silo', ...options }),
  status: 204,
});

describe('hideRecommendedShowRequest', () => {
  it('should resolve void once the hide lands', async () => {
    await expect(hideRecommendedShowRequest({ slug: 'silo' })).resolves
      .toBeUndefined();
  });
});
