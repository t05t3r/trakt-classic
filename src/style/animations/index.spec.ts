import { readMotionTokens } from '#test/beds/css/readMotionTokens.ts';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Vitest's default `css.include: []` empties every `.scss` import, `?raw` too.
const css = readFileSync(join(import.meta.dirname, 'index.scss'), 'utf8');

const { motion, reduced } = readMotionTokens(css);

describe('style: animations', () => {
  it('should spin a full turn', () => {
    expect(css).toMatch(
      /@keyframes spin \{\s*from \{\s*transform: rotate\(0deg\);\s*\}\s*to \{\s*transform: rotate\(360deg\);\s*\}\s*\}/,
    );
  });

  it('should slide across its own width along the reading direction', () => {
    expect(css).toMatch(
      /@keyframes slide \{\s*0% \{\s*transform: translateX\(calc\(var\(--rtl-sign\) \* -100%\)\);\s*\}\s*100% \{\s*transform: translateX\(calc\(var\(--rtl-sign\) \* 100%\)\);\s*\}\s*\}/,
    );
  });

  it('should spin in 2s and slide in 2s', () => {
    expect(motion).toEqual({
      '--animation-duration-spin': '2s',
      '--animation-duration-slide': '2s',
    });
  });

  it('should stop the spin and the slide under reduced motion', () => {
    expect(reduced).toEqual({
      '--animation-duration-spin': '0ms',
      '--animation-duration-slide': '0ms',
    });
  });
});
