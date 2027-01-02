import { describe, expect, it } from 'vitest';
import { dropPageOnChange } from './dropPageOnChange.ts';

describe('dropPageOnChange', () => {
  it('should drop the page in the write that changes the view, the rest of it kept', () => {
    const write = { terms: 'lamb', sort: null };

    expect(dropPageOnChange({ write, isChanged: true })).toEqual({
      terms: 'lamb',
      sort: null,
      page: null,
    });
  });

  it('should leave the page out of a write that changes nothing', () => {
    const write = { terms: 'lamb' };

    expect(dropPageOnChange({ write, isChanged: false })).toStrictEqual({
      terms: 'lamb',
    });
  });
});
