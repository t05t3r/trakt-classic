import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticPeopleMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticPeopleMappedMock.ts';
import { MovieHereticStudiosMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticStudiosMappedMock.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { describe, expect, it } from 'vitest';
import { toMovieStatsRows } from './toMovieStatsRows.ts';

const HERETIC = {
  movie: MovieHereticMappedMock,
  crew: MovieHereticPeopleMappedMock.crew,
  studios: MovieHereticStudiosMappedMock,
};

function rowOf(key: string, input = HERETIC) {
  return toMovieStatsRows(input).find((row) => row.key === key);
}

describe('toMovieStatsRows', () => {
  it("should list the rows in Classic's order", () => {
    expect(toMovieStatsRows(HERETIC).map((row) => row.label)).toEqual([
      'Released',
      'Runtime',
      'Director',
      'Writers',
      'Country',
      'Languages',
      'Studios',
      'Genres',
    ]);
  });

  it('should read the release date as a full day', () => {
    expect(rowOf('released')?.values).toEqual([
      { key: 'released', text: '8 November 2024' },
    ]);
  });

  it("should print the release's local day east of UTC", () => {
    setTimeZone('Asia/Tokyo');
    const movie = {
      ...MovieHereticMappedMock,
      releaseDate: new Date(2022, 4, 27),
    };

    expect(rowOf('released', { ...HERETIC, movie })?.values).toEqual([
      { key: 'released', text: '27 May 2022' },
    ]);
  });

  it('should hand the runtime on in minutes', () => {
    expect(rowOf('runtime')?.values).toEqual([{
      key: 'runtime',
      minutes: 111,
    }]);
  });

  it('should list only the crew with the Director job as directors', () => {
    expect(rowOf('director')?.values).toEqual([
      {
        key: 'scott-beck',
        text: 'Scott Beck',
        href: '/people/scott-beck?movie=916302&department=directing',
      },
      {
        key: 'bryan-woods',
        text: 'Bryan Woods',
        href: '/people/bryan-woods?movie=916302&department=directing',
      },
    ]);
  });

  it("should list the movie's writers", () => {
    expect(rowOf('writers')?.values).toEqual([
      {
        key: 'scott-beck',
        text: 'Scott Beck',
        href: '/people/scott-beck?movie=916302&department=writing',
      },
      {
        key: 'bryan-woods',
        text: 'Bryan Woods',
        href: '/people/bryan-woods?movie=916302&department=writing',
      },
    ]);
  });

  it('should hand its studios to the studios row', () => {
    expect(rowOf('studios')?.values).toHaveLength(4);
  });

  it('should give each row no values when its input is empty', () => {
    const movie = {
      ...MovieHereticMappedMock,
      releaseDate: MAX_DATE,
      runtime: NaN,
      country: undefined,
      languages: [],
      genres: [],
    };

    expect(
      toMovieStatsRows({ movie, crew: [], studios: [] }).flatMap((row) =>
        row.values
      ),
    ).toEqual([]);
  });
});
