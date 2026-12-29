import { describe, expect, it } from 'vitest';
import { matchesTerm } from './matchesTerm.ts';

describe('util: matchesTerm', () => {
  it.each([
    { term: 'Lamb', text: 'Jackson Lamb', matches: true },
    { term: 'son la', text: 'Jackson Lamb', matches: true },
    { term: 'lamb jackson', text: 'Jackson Lamb', matches: false },
    { term: 'LAMB', text: 'Jackson Lamb', matches: true },
    { term: 'lamb', text: 'JACKSON LAMB', matches: true },
    { term: '  lamb ', text: 'Jackson Lamb', matches: true },
    { term: 'penelope', text: 'Penélope Cruz', matches: true },
    { term: 'Penélope', text: 'Penelope Cruz', matches: true },
    { term: 'penélope', text: 'Pene\u0301lope Cruz', matches: true },
    { term: 'soren', text: 'Søren Malling', matches: false },
    { term: 'lamb', text: '', matches: false },
    { term: '', text: 'Jackson Lamb', matches: true },
    { term: '  ', text: '', matches: true },
  ])(
    'should read "$term" in "$text" as $matches',
    ({ term, text, matches }) => {
      expect(matchesTerm(text, term)).toBe(matches);
    },
  );
});
