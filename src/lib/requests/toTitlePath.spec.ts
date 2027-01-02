import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { SILO_EPISODE_ADDRESS } from '#mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { describe, expect, it } from 'vitest';
import { toTitlePath } from './toTitlePath.ts';

describe('util: toTitlePath', () => {
  it('should give the path of a movie', () => {
    expect(toTitlePath(HERETIC_ADDRESS)).toBe('/movies/heretic-2024');
  });

  it('should give a title of a show its path under the show', () => {
    expect(toTitlePath(SILO_EPISODE_ADDRESS))
      .toBe('/shows/silo/seasons/1/episodes/1');
  });
});
