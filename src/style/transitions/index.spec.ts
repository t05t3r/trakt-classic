import { readMotionTokens } from '#test/beds/css/readMotionTokens.ts';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Vitest's default `css.include: []` empties every `.scss` import, `?raw` too.
const css = readFileSync(join(import.meta.dirname, 'index.scss'), 'utf8');

const { motion, reduced } = readMotionTokens(css);

describe('style: transitions', () => {
  it('should declare the Classic durations beside the inherited ones', () => {
    expect(motion).toEqual({
      '--transition-increment': '150ms',
      '--transition-duration-short': '300ms',
      '--transition-default': '500ms',
      '--transition-fast': '250ms',
      '--transition-instant': '100ms',
      '--transition-slow': '1000ms',
    });
  });

  it('should zero every transition token under reduced motion', () => {
    expect(reduced).toEqual(Object.fromEntries(Object.keys(motion).map((name) => [name, '0ms'])));
  });
});
