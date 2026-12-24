import { describe, expect, it } from 'vitest';
import { toChoices } from './toChoices.ts';

const LABELS = {
  shows: () => 'Shows',
  movies: () => 'Movies',
  people: () => 'People',
};

describe('util: toChoices', () => {
  it('should label each value given, in the order given, whatever else the labels hold', () => {
    expect(toChoices(['people', 'shows'], LABELS)).toEqual([
      { value: 'people', label: 'People' },
      { value: 'shows', label: 'Shows' },
    ]);
  });
});
