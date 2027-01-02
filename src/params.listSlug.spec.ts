import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

describe('param: listSlug', () => {
  it.each(['top-gun-collection', 'dracids_list-2', '5022174'])(
    'should accept the slug or id %s',
    (param) => {
      expect(matchParam(params.listSlug, param)).toBe(true);
    },
  );

  it.each(['a%2Fb', 'a%3Fb', 'Top-Gun', ''])(
    "should reject '%s'",
    (param) => {
      expect(matchParam(params.listSlug, param)).toBe(false);
    },
  );
});
