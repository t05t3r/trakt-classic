import type { PersonCredits } from '#lib/requests/models/PersonCredits.ts';
import { MattDamonMovieCreditsMappedMock } from '#mocks/data/people/mapped/MattDamonMovieCreditsMappedMock.ts';
import { MattDamonShowCreditsMappedMock } from '#mocks/data/people/mapped/MattDamonShowCreditsMappedMock.ts';
import { creditOf } from '#test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import { toCreditBook } from './toCreditBook.ts';

const NOTHING: PersonCredits = { cast: [], crew: {} };

const readBook = (department: string | null | undefined) => {
  const { own, departments } = toCreditBook({
    movies: MattDamonMovieCreditsMappedMock,
    shows: MattDamonShowCreditsMappedMock,
    department,
  });

  return {
    own: own?.value,
    departments: departments.map(({ value }) => value),
  };
};

describe('toCreditBook', () => {
  it('should put acting first, then the crew in its own order, for an actor', () => {
    expect(readBook('acting')).toEqual({
      own: 'acting',
      departments: ['acting', 'created-by', 'writing', 'production', 'crew'],
    });
  });

  it("should put the person's own Department first, then acting, then the other crew", () => {
    expect(readBook('production')).toEqual({
      own: 'production',
      departments: ['production', 'acting', 'created-by', 'writing', 'crew'],
    });
  });

  it('should find an own Department the API names creator', () => {
    expect(readBook('creator').own).toBe('created-by');
  });

  it.each([null, undefined, 'unknown', 'lighting'])(
    'should fall back to acting for an own Department of %s',
    (department) => {
      expect(readBook(department).own).toBe('acting');
    },
  );

  it('should fall back to the first crew Department of a person with no acting credit', () => {
    const { own, departments } = toCreditBook({
      movies: {
        cast: [],
        crew: {
          camera: [creditOf({ jobs: ['Other'] })],
          production: [creditOf({ jobs: ['Producer'] })],
        },
      },
      shows: NOTHING,
      department: 'acting',
    });

    expect(own?.value).toBe('production');
    expect(departments.map(({ value }) => value)).toEqual([
      'production',
      'camera',
    ]);
  });

  it('should add the movies and the shows of a Department', () => {
    const { departments } = toCreditBook({
      movies: MattDamonMovieCreditsMappedMock,
      shows: MattDamonShowCreditsMappedMock,
      department: 'acting',
    });

    expect(
      departments.map(({ label, credits }) => ({
        label,
        keys: credits.map(({ key }) => key),
      })),
    ).toEqual([
      {
        label: 'Acting',
        keys: [
          'movie-1117351',
          'movie-1410079',
          'movie-90544',
          'movie-1163232',
          'show-318054',
          'show-4584',
        ],
      },
      { label: 'Created By', keys: ['show-2935'] },
      { label: 'Writing', keys: ['movie-90544'] },
      { label: 'Production', keys: ['movie-90544', 'show-2935'] },
      { label: 'Crew', keys: ['movie-2786'] },
    ]);
  });

  it('should give a title a crew Department lists twice one credit with every job', () => {
    const { departments } = toCreditBook({
      movies: {
        cast: [],
        crew: {
          production: [
            creditOf({ jobs: ['Producer'] }),
            creditOf({ jobs: ['Executive Producer'] }),
          ],
        },
      },
      shows: NOTHING,
      department: 'production',
    });

    expect(
      departments.flatMap(({ credits }) => credits.map(({ jobs }) => jobs)),
    )
      .toEqual([['Producer', 'Executive Producer']]);
  });

  it('should be empty for a person with no credits', () => {
    expect(
      toCreditBook({ movies: NOTHING, shows: NOTHING, department: 'acting' }),
    ).toEqual({ own: undefined, departments: [] });
  });
});
