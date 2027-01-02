import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import { creditOf } from '#test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import { toCreditBook } from './toCreditBook.ts';
import { toKnownForTitles } from './toKnownForTitles.ts';

type Scene = {
  cast?: PersonCredit[];
  crew?: Record<string, PersonCredit[]>;
  own?: string;
  knownFor?: ReadonlyArray<string> | null;
};

function readTitles({ cast = [], crew = {}, own = 'acting', knownFor }: Scene) {
  return toKnownForTitles({
    book: toCreditBook({
      movies: { cast, crew },
      shows: { cast: [], crew: {} },
      department: own,
    }),
    knownFor:
      knownFor === undefined
        ? [...cast, ...Object.values(crew).flat()].map(({ key }) => key)
        : knownFor,
  });
}

const roleIn = (scene: Scene) => readTitles(scene).map(({ role }) => role);

describe('toKnownForTitles', () => {
  it('should give the six with the most votes, the most first', () => {
    const cast = [30, 80, 10, 50, 70, 20, 60, 40].map((votes) => creditOf({ id: votes, votes }));

    expect(readTitles({ cast }).map(({ media }) => media.votes)).toEqual([80, 70, 60, 50, 40, 30]);
  });

  it('should give fewer than six as they are, without a title that has no credit or is not in known_for', () => {
    const [first, second] = [creditOf({ id: 1 }), creditOf({ id: 2 })];

    expect(
      readTitles({ cast: [first, second], knownFor: [first.key, 'movie-404'] }).map(
        ({ key }) => key,
      ),
    ).toEqual([first.key]);
  });

  it('should give a title with credits in two Departments once', () => {
    const media = creditOf({}).media;

    expect(
      readTitles({
        cast: [creditOf({ characters: ['Raymond'] })],
        crew: { directing: [creditOf({ jobs: ['Director'] })] },
      }),
    ).toEqual([{ key: media.key, media, role: 'Raymond' }]);
  });

  it.each([null, []])('should give none for a known_for of %s', (knownFor) => {
    expect(readTitles({ cast: [creditOf({})], knownFor })).toEqual([]);
  });

  it('should read the role in the own Department alone when it has the title', () => {
    expect(
      roleIn({
        own: 'directing',
        cast: [creditOf({ characters: ['Raymond'] })],
        crew: { directing: [creditOf({ jobs: ['Director'] })] },
      }),
    ).toEqual(['Director']);
  });

  it("should name every character, then every job in the menu's order, on a title outside it", () => {
    expect(
      roleIn({
        own: 'editing',
        cast: [creditOf({ characters: ['Raymond'] })],
        crew: {
          sound: [creditOf({ jobs: ['Foley'] })],
          directing: [creditOf({ jobs: ['Director'] })],
          editing: [creditOf({ id: 1, jobs: ['Editor'], votes: 0 })],
        },
      }),
    ).toEqual(['Raymond, Director, Foley', 'Editor']);
  });

  it('should give no role for a credit with none', () => {
    expect(
      roleIn({
        own: 'crew',
        crew: { crew: [creditOf({ jobs: ['In Memory Of'] })] },
      }),
    ).toEqual([undefined]);
  });
});
