import { describe, expect, it } from 'vitest';
import { isWebUrl } from './isWebUrl.ts';

describe('util: isWebUrl', () => {
  it.each([
    { url: 'https://trakt.tv', expected: true },
    { url: 'HTTP://trakt.tv', expected: true },
    { url: 'mailto:someone@trakt.tv', expected: false },
    { url: 'javascript:alert(1)', expected: false },
    { url: '/movies/heretic-2024', expected: false },
    { url: '', expected: false },
  ])('should read "$url" as $expected', ({ url, expected }) => {
    expect(isWebUrl(url)).toBe(expected);
  });
});
