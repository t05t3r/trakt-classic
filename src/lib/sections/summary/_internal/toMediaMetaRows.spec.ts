import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticStudiosMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticStudiosMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toMediaMetaRows } from './toMediaMetaRows.ts';

const HERETIC = {
  media: MovieHereticMappedMock,
  studios: MovieHereticStudiosMappedMock,
};

describe('toMediaMetaRows', () => {
  it('should name the country, the languages, the studios and the genres, in that order', () => {
    expect(toMediaMetaRows(HERETIC)).toEqual([
      {
        key: 'country',
        label: 'Country',
        values: [{ key: 'us', text: 'United States' }],
      },
      {
        key: 'languages',
        label: 'Languages',
        values: [
          { key: 'da', text: 'Danish' },
          { key: 'en', text: 'English' },
        ],
      },
      {
        key: 'studios',
        label: 'Studios',
        values: [
          { key: 'shiny-penny', text: 'Shiny Penny' },
          { key: 'beck-woods', text: 'Beck/Woods' },
          { key: 'a24', text: 'A24' },
          {
            key: 'catchlight-studios-670133a6-7993-41ee-a05a-a806f40a1288',
            text: 'CatchLight Studios',
          },
        ],
      },
      {
        key: 'genres',
        label: 'Genres',
        values: [
          { key: 'horror', text: 'Horror' },
          { key: 'thriller', text: 'Thriller' },
        ],
      },
    ]);
  });

  it('should give each row no values when the media names none', () => {
    const media = {
      ...MovieHereticMappedMock,
      country: undefined,
      languages: undefined,
      genres: [],
    };

    expect(
      toMediaMetaRows({ media, studios: [] }).flatMap((row) => row.values),
    ).toEqual([]);
  });
});
