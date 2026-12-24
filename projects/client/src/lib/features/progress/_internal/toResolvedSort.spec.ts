import { describe, expect, it } from 'vitest';
import { toResolvedSort } from './toResolvedSort.ts';

describe('toResolvedSort', () => {
  describe('on the watched page', () => {
    it.each(
      [
        { by: 'added', how: 'asc', resolved: 'desc' },
        { by: 'added', how: 'desc', resolved: 'asc' },
        { by: 'title', how: 'asc', resolved: 'asc' },
        { by: 'title', how: 'desc', resolved: 'desc' },
        { by: 'released', how: 'asc', resolved: 'asc' },
        { by: 'released', how: 'desc', resolved: 'desc' },
        { by: 'premiered', how: 'asc', resolved: 'asc' },
        { by: 'premiered', how: 'desc', resolved: 'desc' },
        { by: 'popularity', how: 'asc', resolved: 'asc' },
        { by: 'popularity', how: 'desc', resolved: 'desc' },
        { by: 'episodes', how: 'asc', resolved: 'asc' },
        { by: 'episodes', how: 'desc', resolved: 'desc' },
        { by: 'time', how: 'asc', resolved: 'asc' },
        { by: 'time', how: 'desc', resolved: 'desc' },
        { by: 'plays', how: 'asc', resolved: 'asc' },
        { by: 'plays', how: 'desc', resolved: 'desc' },
        { by: 'runtime', how: 'asc', resolved: 'asc' },
        { by: 'runtime', how: 'desc', resolved: 'desc' },
      ] as const,
    )(
      'should resolve $by/$how to $by, $resolved',
      ({ by, how, resolved }) => {
        expect(toResolvedSort({ view: 'watched', sort: { by, how } }))
          .toEqual({ by, how: resolved });
      },
    );
  });

  describe('on the dropped page', () => {
    it.each(
      [
        { by: 'added', how: 'asc', resolved: 'desc' },
        { by: 'added', how: 'desc', resolved: 'asc' },
        { by: 'title', how: 'asc', resolved: 'asc' },
        { by: 'title', how: 'desc', resolved: 'desc' },
        { by: 'hidden', how: 'asc', resolved: 'asc' },
        { by: 'hidden', how: 'desc', resolved: 'desc' },
      ] as const,
    )(
      'should resolve $by/$how to $by, $resolved',
      ({ by, how, resolved }) => {
        expect(toResolvedSort({ view: 'dropped', sort: { by, how } }))
          .toEqual({ by, how: resolved });
      },
    );
  });
});
