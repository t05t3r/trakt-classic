import { OFFICIAL_MEDIA_LIST } from '$mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { describe, expect, it } from 'vitest';
import { toListLinks } from './toListLinks.ts';

describe('toListLinks', () => {
  it('should link an official list to its official page by its id', () => {
    expect(
      toListLinks({
        ...OFFICIAL_MEDIA_LIST,
        user: { ...OFFICIAL_MEDIA_LIST.user, slug: 'trakt' },
      })?.href,
    )
      .toBe('/lists/official/2345');
  });

  it('should link an official list though its owner has no slug', () => {
    expect(
      toListLinks({
        ...OFFICIAL_MEDIA_LIST,
        user: { ...OFFICIAL_MEDIA_LIST.user, slug: null },
      })?.href,
    )
      .toBe('/lists/official/2345');
  });

  it("should link a personal list to its owner's list page", () => {
    expect(toListLinks(PERSONAL_MEDIA_LIST)?.href).toBe(
      '/users/harry_du_bois/lists/silos',
    );
  });

  it('should name an official list by its id', () => {
    expect(toListLinks(OFFICIAL_MEDIA_LIST)?.progress)
      .toEqual({ kind: 'official', id: 2345 });
  });

  it("should name a personal list by its owner's slug and its numeric id", () => {
    expect(toListLinks(PERSONAL_MEDIA_LIST)?.progress).toEqual({
      kind: 'personal',
      user: 'harry_du_bois',
      slug: '5678',
    });
  });

  it('should give no links for a personal list whose owner has no slug', () => {
    expect(
      toListLinks({
        ...PERSONAL_MEDIA_LIST,
        user: { ...PERSONAL_MEDIA_LIST.user, slug: null },
      }),
    )
      .toBeUndefined();
  });
});
