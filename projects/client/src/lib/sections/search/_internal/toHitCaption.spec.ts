import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toHitCaption } from './toHitCaption.ts';

const movie = (runtime: number) =>
  ({
    type: 'movie',
    movie: { ...MovieHereticMappedMock, runtime },
  }) as const;

const show = (count: number) =>
  ({
    type: 'show',
    show: { ...ShowSiloMappedMock, episode: { count } },
  }) as const;

describe('util: toHitCaption', () => {
  it("should read a movie's runtime", () => {
    expect(toHitCaption(movie(111))).toBe('1h 51m');
  });

  it.each([
    { count: 1, caption: '1 episode' },
    { count: 1234, caption: '1,234 episodes' },
  ])("should read a show's $caption", ({ count, caption }) => {
    expect(toHitCaption(show(count))).toBe(caption);
  });

  it.each([
    { scenario: 'a movie with no runtime', hit: movie(NaN) },
    { scenario: 'a movie of 0 minutes', hit: movie(0) },
    { scenario: 'a show with no episode count', hit: show(NaN) },
    { scenario: 'a show of 0 episodes', hit: show(0) },
  ])('should read nothing for $scenario', ({ hit }) => {
    expect(toHitCaption(hit)).toBeUndefined();
  });
});
