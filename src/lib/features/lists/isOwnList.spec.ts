import { describe, expect, it } from 'vitest';
import { isOwnList } from './isOwnList.ts';

describe('isOwnList', () => {
  it("should own a list whose owner's slug is the viewer's", () => {
    expect(isOwnList('harry-du-bois', 'harry-du-bois')).toBe(true);
  });

  it("should not own another user's list", () => {
    expect(isOwnList('kim-kitsuragi', 'harry-du-bois')).toBe(false);
  });

  it.each([
    ['owner', undefined, 'harry-du-bois'],
    ['owner', null, 'harry-du-bois'],
    ['viewer', 'harry-du-bois', undefined],
    ['viewer', 'harry-du-bois', null],
    ['owner and viewer', undefined, undefined],
  ])('should not own a list with a nil %s slug', (_, owner, viewer) => {
    expect(isOwnList(owner, viewer)).toBe(false);
  });
});
