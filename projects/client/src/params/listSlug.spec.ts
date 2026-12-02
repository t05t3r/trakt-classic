import { describe, expect, it } from 'vitest';
import { match } from './listSlug.ts';

describe('param: listSlug', () => {
  it.each(['top-gun-collection', 'dracids_list-2', '5022174'])(
    'should accept the slug or id %s',
    (param) => {
      expect(match(param)).toBe(true);
    },
  );

  it.each(['a%2Fb', 'a%3Fb', 'Top-Gun', ''])(
    "should reject '%s'",
    (param) => {
      expect(match(param)).toBe(false);
    },
  );
});
