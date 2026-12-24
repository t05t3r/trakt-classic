import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { parseJsonWith } from './parseJsonWith.ts';

const TermsSchema = z.object({ term: z.string() }).array();

describe('util: parseJsonWith', () => {
  it('should return the value a string that fits the schema holds', () => {
    expect(parseJsonWith('[{"term":"silo"}]', TermsSchema))
      .toEqual([{ term: 'silo' }]);
  });

  it.each([
    ['an absent string', null],
    ['a string that is not JSON', 'silo'],
    ['JSON of another shape', '[{"term":1}]'],
  ])('should return null for %s', (_, value) => {
    expect(parseJsonWith(value, TermsSchema)).toBeNull();
  });
});
