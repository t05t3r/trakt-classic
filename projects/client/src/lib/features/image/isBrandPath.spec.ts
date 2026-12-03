import { BRAND_MARK_PATH } from '$mocks/data/images/BRAND_MARK_PATH.ts';
import { describe, expect, it } from 'vitest';
import { isBrandPath } from './isBrandPath.ts';

describe('isBrandPath', () => {
  it('should accept the mark', () => {
    expect(isBrandPath(BRAND_MARK_PATH)).toBe(true);
  });

  it('should accept a name of letters, digits, dashes and underscores', () => {
    expect(isBrandPath('brand/Mark_2-dark.svg')).toBe(true);
  });

  it('should accept a name of 64 characters', () => {
    expect(isBrandPath(`brand/${'a'.repeat(64)}.svg`)).toBe(true);
  });

  it.each([
    ['another folder', 'logos/mark.svg'],
    ['no folder', 'mark.svg'],
    ['the email prefix', `email/${BRAND_MARK_PATH}`],
    ['a nested path', 'brand/old/mark.svg'],
    ['a traversal', 'brand/../mark.svg'],
    ['an empty name', 'brand/.svg'],
    ['a name of 65 characters', `brand/${'a'.repeat(65)}.svg`],
    ['a dot in the name', 'brand/mark.v2.svg'],
    ['a space in the name', 'brand/mark disc.svg'],
    ['an encoded character', 'brand/mark%20disc.svg'],
    ['another extension', 'brand/mark.png'],
    ['an uppercase extension', 'brand/mark.SVG'],
    ['a query string', `${BRAND_MARK_PATH}?v=1`],
    ['a trailing newline', `${BRAND_MARK_PATH}\n`],
  ])('should refuse %s', (_, path) => {
    expect(isBrandPath(path)).toBe(false);
  });
});
