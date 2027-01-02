import { mockRequestEvent } from '$test/beds/request/mockRequestEvent.ts';
import { describe, expect, it } from 'vitest';
import { toLocationKeepingSearch } from './toLocationKeepingSearch.ts';

const eventFor = (url: string) => mockRequestEvent({ url });

describe('util: toLocationKeepingSearch', () => {
  it("should lead to the path, keeping the URL's search", () => {
    const { url, untrack } = eventFor('http://localhost/a?sort=rank,asc');

    expect(toLocationKeepingSearch({ url, untrack, toPath: () => '/b' }))
      .toBe('/b?sort=rank,asc');
  });

  it("should build the path from the URL's own path", () => {
    const { url, untrack } = eventFor('http://localhost/a/c?page=2');

    expect(
      toLocationKeepingSearch({
        url,
        untrack,
        toPath: (pathname) => pathname.replace('/a', '/b'),
      }),
    ).toBe('/b/c?page=2');
  });

  it('should read no URL property that reruns a load on a client navigation', () => {
    const event = eventFor('http://localhost/a/c?page=2');

    toLocationKeepingSearch({
      url: event.url,
      untrack: event.untrack,
      toPath: (pathname) => pathname,
    });

    expect(event.trackedUrlReads).toEqual([]);
  });
});
