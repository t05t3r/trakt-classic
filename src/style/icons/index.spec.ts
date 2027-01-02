import { compileStyle } from '#test/beds/css/compileStyle.ts';
import { describe, expect, it } from 'vitest';

describe('style: icons', () => {
  it('should turn an expander over while its control is open, fast, and fade its colour', async () => {
    const css = await compileStyle('icons/index.scss', 'compressed');

    expect(css).toContain(
      '.trakt-icon-expander{transition:transform var(--transition-fast),color var(--transition-default)}',
    );
    expect(css).toContain(
      '[aria-expanded=true] .trakt-icon-expander{transform:rotate(180deg)}',
    );
  });
});
