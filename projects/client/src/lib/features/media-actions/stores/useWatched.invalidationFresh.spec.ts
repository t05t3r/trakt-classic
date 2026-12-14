import { renderAddWhileRefetchHeld } from '$test/beds/media-actions/renderAddWhileRefetchHeld.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { describe, expect, it } from 'vitest';

// The invalidation hook fires once per query id per module, so this probe needs a module where it has seen none.
describe('store: useWatched, invalidation hook on a fresh module', () => {
  // Captures the load too, so a refetch the hook starts on data under 30 s old would show.
  it('should refuse another add while the refetch of a write on data under 30 s old is held', async () => {
    const requests = await captureRequests(async () => {
      const addWhileHeld = await renderAddWhileRefetchHeld();
      expect(await addWhileHeld()).toBeNull();
    });

    const post = requests.indexOf('POST /sync/history');
    expect(post).toBeGreaterThan(-1);
    // The load's requests race, so their order is not checked.
    // Each watched read ends at an empty page.
    expect(requests.slice(0, post).toSorted()).toEqual([
      'GET /users/me/watched/movies',
      'GET /users/me/watched/movies',
      'GET /users/me/watched/shows',
      'GET /users/me/watched/shows',
      'GET /users/settings',
    ]);
    expect(requests.slice(post)).toEqual([
      'POST /sync/history',
      'GET /users/me/watched/movies',
    ]);
  });
});
