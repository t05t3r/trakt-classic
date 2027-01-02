import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import { stubLocation } from '#test/beds/url/stubLocation.ts';
import { waitFor } from '@testing-library/svelte';
import { updated } from '$app/state';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reloadForStaleChunk } from './reloadForStaleChunk.ts';

describe('util: reloadForStaleChunk', () => {
  const IMMUTABLE = 'https://trakt.example/_app/immutable';
  const LAZY_CHUNK =
    `Failed to fetch dynamically imported module: ${IMMUTABLE}/chunks/Dx1.js`;

  let isNewVersion = true;

  const setOnline = (isOnline: boolean) =>
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(isOnline);

  const failToLoad = (message = LAZY_CHUNK) =>
    void reloadForStaleChunk({ payload: new Error(message) });

  beforeEach(() => {
    sessionStorage.clear();
    isNewVersion = true;
    vi.spyOn(updated, 'check').mockImplementation(() =>
      Promise.resolve(isNewVersion)
    );
    setOnline(true);
  });

  afterEach(() => vi.restoreAllMocks());

  it('should reload the page when a new version took the chunk away', async () => {
    const location = stubLocation();

    failToLoad();

    await waitFor(() => expect(location.reload).toHaveBeenCalledOnce());
  });

  it('should reload once when several chunks fail together, and never again in the session', async () => {
    const location = stubLocation();

    failToLoad();
    failToLoad();
    await waitFor(() => expect(location.reload).toHaveBeenCalled());
    failToLoad();
    await waitNegativeClaim();

    expect(location.reload).toHaveBeenCalledOnce();
  });

  it('should not reload while the version is the same, and still reload for a later one', async () => {
    const location = stubLocation();
    isNewVersion = false;

    failToLoad();
    await waitNegativeClaim();
    expect(location.reload).not.toHaveBeenCalled();

    isNewVersion = true;
    failToLoad();
    await waitFor(() => expect(location.reload).toHaveBeenCalledOnce());
  });

  it('should do nothing offline, and still reload once back online', async () => {
    const location = stubLocation();
    setOnline(false);

    failToLoad();
    await waitNegativeClaim();
    expect(updated.check).not.toHaveBeenCalled();
    expect(location.reload).not.toHaveBeenCalled();

    setOnline(true);
    failToLoad();
    await waitFor(() => expect(location.reload).toHaveBeenCalledOnce());
  });

  it.each([
    [
      "a route's own chunk",
      `Failed to fetch dynamically imported module: ${IMMUTABLE}/nodes/4.Bq2.js`,
    ],
    [
      "a stylesheet, which may be a route's",
      'Unable to preload CSS for /_app/immutable/assets/4.Cz3.css',
    ],
    ['a chunk the browser does not name', 'Importing a module script failed.'],
  ])('should leave %s to the router', async (_name, message) => {
    const location = stubLocation();

    failToLoad(message);
    await waitNegativeClaim();

    expect(location.reload).not.toHaveBeenCalled();
  });

  it('should not cut a navigation that started meanwhile', async () => {
    const location = stubLocation();

    failToLoad();
    startNavigation('link', '/movies');
    await waitNegativeClaim();

    expect(location.reload).not.toHaveBeenCalled();
  });

  it.each(['getItem', 'setItem'])(
    'should not reload when the storage refuses %s, since it could not stop at one',
    async (method) => {
      const location = stubLocation();
      vi.stubGlobal('sessionStorage', {
        getItem: () => null,
        setItem: () => {},
        [method]: () => {
          throw new Error('SecurityError: storage is blocked');
        },
      });

      failToLoad();
      await waitNegativeClaim();

      expect(location.reload).not.toHaveBeenCalled();
    },
  );
});
