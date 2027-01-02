import { describe, expect, it } from 'vitest';
import { toOwnTitlePath } from './toOwnTitlePath.ts';

describe('toOwnTitlePath', () => {
  it.each([
    ['https://app.trakt.tv/movies/good-will-hunting-1997'],
    ['https://trakt.tv/movies/good-will-hunting-1997'],
    ['https://www.trakt.tv/movies/good-will-hunting-1997'],
    ['http://trakt.tv/movies/good-will-hunting-1997'],
    ['https://app.trakt.tv/movies/good-will-hunting-1997/'],
    ['https://app.trakt.tv/movies/good-will-hunting-1997?ref=bio#overview'],
  ])('should give our path of the movie at %s', (href) => {
    expect(toOwnTitlePath(href)).toBe('/movies/good-will-hunting-1997');
  });

  it.each([
    ['https://app.trakt.tv/shows/silo', '/shows/silo'],
    ['https://app.trakt.tv/shows/silo/seasons/0', '/shows/silo/seasons/0'],
    ['https://app.trakt.tv/shows/silo/seasons/2', '/shows/silo/seasons/2'],
    [
      'https://trakt.tv/shows/silo/seasons/2/episodes/10?ref=bio',
      '/shows/silo/seasons/2/episodes/10',
    ],
  ])('should give our path of %s', (href, path) => {
    expect(toOwnTitlePath(href)).toBe(path);
  });

  it.each([
    ['another site', 'https://example.com/movies/heretic-2024'],
    ['a host that only ends alike', 'https://nottrakt.tv/movies/heretic-2024'],
    ['another Trakt host', 'https://auth.trakt.tv/movies/heretic-2024'],
    ['the home page', 'https://app.trakt.tv/'],
    ['a person', 'https://app.trakt.tv/people/matt-damon'],
    ['a list page of movies', 'https://trakt.tv/movies/trending'],
    ['a list page of shows', 'https://trakt.tv/shows/popular'],
    ['no slug', 'https://trakt.tv/movies'],
    ['a page under a title', 'https://trakt.tv/movies/heretic-2024/comments'],
    ['a movie with a season', 'https://trakt.tv/movies/heretic-2024/seasons/1'],
    ['a season that is no number', 'https://trakt.tv/shows/silo/seasons/all'],
    ['no season number', 'https://trakt.tv/shows/silo/seasons'],
    ['no episode number', 'https://trakt.tv/shows/silo/seasons/1/episodes'],
    ['a slug Trakt never gives', 'https://trakt.tv/movies/heretic%2F2024'],
    ['a malformed escape', 'https://trakt.tv/movies/%E0%A4%A'],
    ['no address', 'movies/heretic-2024'],
    ['an empty text', ''],
  ])('should give no path for %s', (_, href) => {
    expect(toOwnTitlePath(href)).toBeUndefined();
  });
});
