import { OFFICIAL_MEDIA_LIST } from '$mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { describe, expect, it } from 'vitest';
import { toListHref } from './toListHref.ts';

describe('toListHref', () => {
  it('should link an official list to its official page by its id', () => {
    expect(
      toListHref({
        ...OFFICIAL_MEDIA_LIST,
        user: { ...OFFICIAL_MEDIA_LIST.user, slug: 'trakt' },
      }),
    )
      .toBe('/lists/official/2345');
  });

  it('should link an official list though its owner has no slug', () => {
    expect(
      toListHref({
        ...OFFICIAL_MEDIA_LIST,
        user: { ...OFFICIAL_MEDIA_LIST.user, slug: null },
      }),
    )
      .toBe('/lists/official/2345');
  });

  it("should link a personal list to its owner's list page", () => {
    expect(toListHref(PERSONAL_MEDIA_LIST)).toBe(
      '/users/harry_du_bois/lists/silos',
    );
  });

  it('should give no link for a personal list whose owner has no slug', () => {
    expect(
      toListHref({
        ...PERSONAL_MEDIA_LIST,
        user: { ...PERSONAL_MEDIA_LIST.user, slug: null },
      }),
    )
      .toBeUndefined();
  });
});
