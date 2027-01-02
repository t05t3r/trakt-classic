import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import { creditOf } from '#test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import { toCreditBook } from './toCreditBook.ts';
import { toHeroCredit } from './toHeroCredit.ts';

const ACTED = creditOf({ characters: ['Raymond'] });
const DIRECTED = creditOf({ jobs: ['Director'] });
const PRODUCED = creditOf({ jobs: ['Producer'] });
const FILMED = creditOf({ jobs: ['Other'] });
const TITLE = ACTED.key;

const ON_ANOTHER_TITLE = creditOf({ id: 1, jobs: ['Editor'] });

type Scene = {
  own?: string;
  picked?: string;
  title?: string;
  cast?: PersonCredit[];
  crew?: Record<string, PersonCredit[]>;
};

function readHero({ own, picked = '', title = TITLE, cast = [], crew = {} }: Scene) {
  const hero = toHeroCredit({
    book: toCreditBook({
      movies: { cast, crew: { ...crew, editing: [ON_ANOTHER_TITLE] } },
      shows: { cast: [], crew: {} },
      department: own,
    }),
    picked,
    title,
  });

  return hero && [hero.department.label, hero.credit];
}

describe('toHeroCredit', () => {
  const everywhere = {
    cast: [ACTED],
    crew: { camera: [FILMED], production: [PRODUCED], directing: [DIRECTED] },
  };

  it('should take the credit in the picked Department', () => {
    expect(readHero({ ...everywhere, own: 'directing', picked: 'camera' })).toEqual([
      'Camera',
      FILMED,
    ]);
  });

  it.each(['editing', 'lighting', ''])(
    'should take the one in the own Department for a pick of "%s", with none on the title',
    (picked) => {
      expect(readHero({ ...everywhere, own: 'production', picked })).toEqual([
        'Production',
        PRODUCED,
      ]);
    },
  );

  it('should take acting before the crew when neither has one', () => {
    expect(readHero({ ...everywhere, own: 'editing', picked: 'editing' })).toEqual([
      'Acting',
      ACTED,
    ]);
  });

  it("should take the first crew Department in the menu's order last", () => {
    expect(readHero({ crew: everywhere.crew, own: 'editing', picked: 'editing' })).toEqual([
      'Directing',
      DIRECTED,
    ]);
  });

  it('should give none for a title the person has no credit on, or for no title', () => {
    const book = toCreditBook({
      movies: { cast: [ACTED], crew: {} },
      shows: { cast: [], crew: {} },
      department: 'acting',
    });

    expect(readHero({ ...everywhere, title: 'movie-404' })).toBeUndefined();
    expect(toHeroCredit({ book, picked: 'acting', title: undefined })).toBeUndefined();
  });

  it('should tell a movie from a show of the same id', () => {
    expect(readHero({ ...everywhere, title: TITLE.replace('movie', 'show') })).toBeUndefined();
  });
});
