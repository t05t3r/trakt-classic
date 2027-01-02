import { compileStyle } from '#test/beds/css/compileStyle.ts';
import { describe, expect, it } from 'vitest';

const compileBar = () => compileStyle('loading-bar/index.scss', 'compressed');

describe('style: loading bar', () => {
  it("should lie along the window's top edge, over the header, in the progress purple", async () => {
    expect(await compileBar()).toContain(
      [
        '.trakt-loading-bar{',
        'position:fixed;',
        'inset-block-start:0;',
        'inset-inline:0;',
        'z-index:var(--layer-top);',
        'height:var(--loading-bar-height);',
        'background:var(--color-progress-fill);',
      ].join(''),
    );
  });

  it('should wait 250ms, whatever the motion setting', async () => {
    const css = await compileBar();

    expect(css).toContain(':root{--loading-bar-delay: 250ms}');
    expect(css).not.toContain('@media');
  });

  it('should hold its first frame, off-screen, while it waits', async () => {
    expect(await compileBar()).toContain(
      'animation:slide var(--animation-duration-slide) var(--loading-bar-delay) linear infinite backwards',
    );
  });
});
