import { describe, expect, it } from 'vitest';
import { toSearchPathType } from './toSearchPathType.ts';

describe('util: toSearchPathType', () => {
  it.each([
    { pathname: '/search', type: 'media' },
    { pathname: '/search/shows', type: 'shows' },
    { pathname: '/search/movies', type: 'movies' },
    { pathname: '/search/people', type: 'people' },
    { pathname: '/search/lists', type: 'lists' },
  ])('should read $pathname as the type $type', ({ pathname, type }) => {
    expect(toSearchPathType(pathname)).toBe(type);
  });

  it.each(['/', '/searches', '/search/media', '/search/episodes', '/shows'])(
    'should read no type from %s',
    (pathname) => {
      expect(toSearchPathType(pathname)).toBeUndefined();
    },
  );
});
