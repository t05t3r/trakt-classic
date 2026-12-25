import { SPECIALS } from '$lib/utils/media/SPECIALS.ts';
import { describe, expect, it } from 'vitest';
import { toShowPath } from './toShowPath.ts';

describe('util: toShowPath', () => {
  it('should give the path of a show', () => {
    expect(toShowPath({ slug: 'silo' })).toBe('/shows/silo');
  });

  it('should give the path of a season, the specials included', () => {
    expect(toShowPath({ slug: 'silo', season: SPECIALS }))
      .toBe('/shows/silo/seasons/0');
  });

  it('should give the path of an episode', () => {
    expect(toShowPath({ slug: 'silo', season: 1, episode: 2 }))
      .toBe('/shows/silo/seasons/1/episodes/2');
  });
});
