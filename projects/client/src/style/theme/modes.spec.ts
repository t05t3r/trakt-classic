import metacriticHighLogo from '$lib/assets/ratings/metacritic-high.svg?raw';
import metacriticLowLogo from '$lib/assets/ratings/metacritic-low.svg?raw';
import metacriticMediumLogo from '$lib/assets/ratings/metacritic-medium.svg?raw';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileAsync } from 'sass-embedded';
import { describe, expect, it } from 'vitest';

const STYLE_ROOT = join(import.meta.dirname, '..');

const compileModes = async () => {
  const { css } = await compileAsync(join(import.meta.dirname, 'modes.scss'), {
    importers: [{
      findFileUrl: (url) =>
        url.startsWith('$style/')
          ? pathToFileURL(join(STYLE_ROOT, url.slice('$style/'.length)))
          : null,
    }],
  });

  return css;
};

const METACRITIC_LOGOS = [
  ['high', metacriticHighLogo],
  ['medium', metacriticMediumLogo],
  ['low', metacriticLowLogo],
] as const;

const ringFillsOf = (svg: string) =>
  Array.from(
    new DOMParser()
      .parseFromString(svg, 'image/svg+xml')
      .querySelectorAll('path[fill]'),
    (path) => path.getAttribute('fill')?.toLowerCase(),
  ).filter((fill) => fill !== '#f2f2f2');

const rootBlock = (css: string) => css.split('@media').at(0) ?? '';

const rootAndMedia = (css: string) => {
  const [root = '', ...media] = css.split('@media');
  return { root, media: media.join('') };
};

describe('style: modes', () => {
  it("should set the list subnav at Classic's description surface and 20px gear", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain(
      '--color-surface-list-description: var(--shade-870);',
    );
    expect(root).toContain('--icon-size-subnav: var(--ni-20);');
    expect(media).not.toContain('--icon-size-subnav');
  });

  it("should size the progress row's glyphs to Classic's ink", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--icon-size-seasons-box: var(--ni-10);');
    expect(media).not.toContain('--icon-size-seasons-box');
  });

  it("should colour the sidenav's collapse glyph and the disabled prev / next step as Classic's #666 and #444", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-sidenav-collapse: var(--shade-640);');
    expect(root).toContain('--color-prev-next-disabled: var(--shade-760);');
  });

  it.each(METACRITIC_LOGOS)(
    'should fill the %s metacritic logo ring with its metascore band colour',
    async (band, svg) => {
      const root = rootBlock(await compileModes());
      const token = root
        .match(new RegExp(`--color-metascore-${band}:\\s*([^;]+);`))
        ?.at(1);

      expect(token).toMatch(/^#[0-9a-f]{6}$/i);
      expect(ringFillsOf(svg)).toEqual([token?.toLowerCase()]);
    },
  );
});
