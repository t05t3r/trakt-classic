import { describe, expect, it } from 'vitest';
import { toFirstCover } from './toFirstCover.ts';

const coverOf = ({ id }: { id: number }) => `/img/fanarts/${id}.jpg`;

describe('util: toFirstCover', () => {
  it("should take the first entry's cover", () => {
    expect(toFirstCover([{ id: 1 }, { id: 2 }], coverOf))
      .toBe('/img/fanarts/1.jpg');
  });

  it('should take no cover from a page with no entries', () => {
    expect(toFirstCover([], coverOf)).toBeUndefined();
  });

  it('should take no cover before the entries have landed', () => {
    expect(toFirstCover(undefined, coverOf)).toBeUndefined();
  });
});
