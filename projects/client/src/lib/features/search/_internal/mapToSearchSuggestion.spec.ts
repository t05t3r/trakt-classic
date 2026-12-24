import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { HUGH_GRANT } from '$mocks/data/search/HUGH_GRANT.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToSearchSuggestion } from './mapToSearchSuggestion.ts';

const TODAY = new Date(2026, 11, 22);

const list = (
  fields: Partial<MediaListSummary> = {},
  base = ForeignListSummaryMappedMock,
) =>
  mapToSearchSuggestion({ type: 'list', list: { ...base, ...fields } }, TODAY);

describe('util: mapToSearchSuggestion', () => {
  it('should map a movie to its page, its year and its genres', () => {
    expect(mapToSearchSuggestion(
      { type: 'movie', movie: MovieHereticMappedMock },
      TODAY,
    )).toEqual({
      key: MovieHereticMappedMock.key,
      kind: 'movie',
      href: '/movies/heretic-2024',
      title: 'Heretic',
      year: 2024,
      image: MovieHereticMappedMock.poster.url.thumb,
      chips: ['Horror', 'Thriller'],
    });
  });

  it('should map a show to its page, its year and its genres', () => {
    expect(mapToSearchSuggestion(
      { type: 'show', show: ShowSiloMappedMock },
      TODAY,
    )).toEqual({
      key: ShowSiloMappedMock.key,
      kind: 'show',
      href: '/shows/silo',
      title: 'Silo',
      year: 2023,
      image: ShowSiloMappedMock.poster.url.thumb,
      chips: ['Drama', 'Science Fiction'],
    });
  });

  it('should show the first three genres at most', () => {
    const suggestion = mapToSearchSuggestion({
      type: 'movie',
      movie: {
        ...MovieHereticMappedMock,
        genres: ['horror', 'thriller', 'drama', 'mystery'],
      },
    }, TODAY);

    expect(suggestion?.chips).toEqual(['Horror', 'Thriller', 'Drama']);
  });

  it('should leave out the year and the genres a title lacks', () => {
    const suggestion = mapToSearchSuggestion({
      type: 'movie',
      movie: { ...MovieHereticMappedMock, year: null, genres: [] },
    }, TODAY);

    expect(suggestion?.year).toBeUndefined();
    expect(suggestion?.chips).toEqual([]);
  });

  it('should map a person to their page, their age and their department', () => {
    expect(mapToSearchSuggestion({ type: 'person', person: HUGH_GRANT }, TODAY))
      .toEqual({
        key: 'person-4705',
        kind: 'person',
        href: '/people/hugh-grant',
        title: 'Hugh Grant',
        image: HUGH_GRANT.headshot.url.thumb,
        chips: ['Age 66', 'Acting'],
      });
  });

  it("should map a personal List to its page, its owner's display name and its items", () => {
    const { user, posters } = ForeignListSummaryMappedMock;

    expect(list()).toEqual({
      key: 'list-24680',
      kind: 'list',
      href: `/users/${user.slug}/lists/digitally-released-series`,
      title: 'Digitally Released Series',
      image: posters.at(0)?.url.thumb,
      owner: { name: user.name.full, slug: user.slug },
      chips: ['138 Items'],
    });
  });

  it('should count one item of a List in the singular', () => {
    expect(list({ count: 1 })?.chips).toEqual(['1 Item']);
  });

  it('should have no image for a List with no poster', () => {
    expect(list({ posters: [] })?.image).toBeUndefined();
  });

  it('should map an official List to its page, with no owner though its user has a slug', () => {
    const { user } = ForeignListSummaryMappedMock;
    const official = list({ user }, OfficialListSummaryMappedMock);

    expect(official).toMatchObject({
      kind: 'official',
      href: '/lists/official/3456',
      title: 'Heretic Collection',
      chips: ['3 Items'],
    });
    expect(official?.owner).toBeUndefined();
  });

  it('should skip a List with no link, its owner having no slug', () => {
    const { user } = ForeignListSummaryMappedMock;

    expect(list({ user: { ...user, slug: null } })).toBeUndefined();
  });
});
