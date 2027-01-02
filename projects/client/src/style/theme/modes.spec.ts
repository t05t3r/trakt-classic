import metacriticHighLogo from '$lib/assets/ratings/metacritic-high.svg?raw';
import metacriticLowLogo from '$lib/assets/ratings/metacritic-low.svg?raw';
import metacriticMediumLogo from '$lib/assets/ratings/metacritic-medium.svg?raw';
import posterFile from '$lib/assets/placeholders/poster.svg?raw';
import { compileStyle } from '$test/beds/css/compileStyle.ts';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const STYLE_ROOT = join(import.meta.dirname, '..');

const compileModes = () => compileStyle('theme/modes.scss');

const METACRITIC_LOGOS = [
  ['high', metacriticHighLogo],
  ['medium', metacriticMediumLogo],
  ['low', metacriticLowLogo],
] as const;

const PERSON_TOKENS = [
  ['color-period-light-blue', '#6eb6e0'],
  ['color-period-light-blue-dim', '#47677a'],
  ['color-period-green', '#40ae5a'],
  ['color-period-green-dim', '#35633e'],
  ['color-period-yellow', '#f2b233'],
  ['color-period-yellow-dim', '#81652f'],
  ['color-period-orange', '#e0662a'],
  ['color-period-orange-dim', '#7a432a'],
  ['color-period-red', '#d43b3c'],
  ['color-period-red-dim', '#753131'],
  ['color-period-pink', '#e8517a'],
  ['color-period-pink-dim', '#7f3a4c'],
  ['color-period-purple', '#9b59b6'],
  ['color-period-purple-dim', '#5c3d67'],
  ['color-period-blue', '#4e7dde'],
  ['color-period-blue-dim', '#394e79'],
  ['color-period-none', 'var(--shade-350)'],
  ['color-period-track', 'var(--shade-870)'],
  ['period-selected-opacity', '0.18'],
  ['period-row-height', 'var(--ni-24)'],
  ['credit-poster-width', 'var(--ni-54)'],
  ['watched-box-height', 'var(--ni-60)'],
  ['credit-action-size', 'var(--ni-32)'],
] as const;

const ringFillsOf = (svg: string) =>
  Array.from(
    new DOMParser()
      .parseFromString(svg, 'image/svg+xml')
      .querySelectorAll('path[fill]'),
    (path) => path.getAttribute('fill')?.toLowerCase(),
  ).filter((fill) => fill !== '#f2f2f2');

const SHADES = readFileSync(join(STYLE_ROOT, 'palette/shade.scss'), 'utf8');

const rootBlock = (css: string) => css.split('@media').at(0) ?? '';

const rootAndMedia = (css: string) => {
  const [root = '', ...media] = css.split('@media');
  return { root, media: media.join('') };
};

describe('style: modes', () => {
  it('should draw the focus ring white between black edges, in 4px of room, at every width', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--color-focus-ring: var(--shade-10);');
    expect(root).toContain('--color-focus-ring-edge: var(--shade-930);');
    expect(root).toContain('--focus-ring-room: var(--ni-4);');
    expect(root).toContain('--focus-ring-room-negative: var(--ni-neg-4);');
    expect(media).not.toContain('focus-ring');
  });

  it("should set the list subnav at Classic's description surface", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain(
      '--color-surface-list-description: var(--shade-870);',
    );
  });

  it('should size the icon controls 22px, and 20px on phones', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--icon-size-control: var(--ni-22);');
    expect(media).toContain('--icon-size-control: var(--ni-20);');
  });

  it("should give the header's end padding a unit on phones, which calc() needs", async () => {
    const { media } = rootAndMedia(await compileModes());

    expect(media).toContain('--header-padding-inline-end: var(--ni-0);');
  });

  it("should size the navbar's glyphs 22px at every width", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--icon-size-navbar: var(--ni-22);');
    expect(media).not.toContain('--icon-size-navbar');
  });

  it("should size a text trigger's caret 11px at every width", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--icon-size-trigger-caret: var(--ni-11);');
    expect(media).not.toContain('--icon-size-trigger-caret');
  });

  it('should make a text button, a toolbar icon button and a field 34px high at every width', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--control-height: var(--ni-34);');
    expect(media).not.toContain('--control-height');
  });

  it('should size typed text 14px, and 16px on touch screens', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--font-size-field: var(--font-size-button);');
    expect(root).toContain('--font-size-button: var(--ni-14);');
    expect(media).toMatch(
      /\(hover: none\) and \(pointer: coarse\) \{[^}]*--font-size-field: var\(--ni-16\);/,
    );
    expect(media).not.toContain('--font-size-button');
  });

  it('should size an icon button 40px in the header, 30px in a row or a dialog, and 34px there on phones, and 24px inside text', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--icon-button-size-navbar: var(--ni-40);');
    expect(root).toContain('--icon-button-size: var(--ni-30);');
    expect(root).toContain('--icon-button-size-inline: var(--ni-24);');
    expect(media).toContain('--icon-button-size: var(--ni-34);');
    expect(media).not.toContain('--icon-button-size-navbar');
    expect(media).not.toContain('--icon-button-size-inline');
  });

  it("should size a button's glyph 18px, and one inside text 14px, at every width", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--icon-size-button: var(--ni-18);');
    expect(root).toContain('--icon-size-inline: var(--ni-14);');
    expect(media).not.toContain('--icon-size-button');
    expect(media).not.toContain('--icon-size-inline');
  });

  it("should count a season's toggle and its menu as 10px wide at every width", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--season-control-room: var(--ni-10);');
    expect(media).not.toContain('--season-control-room');
  });

  it("should size the header's mark 34px at every width", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--header-mark-size: var(--ni-34);');
    expect(media).not.toContain('--header-mark-size');
  });

  it("should colour the sidenav's collapse glyph and the disabled prev / next step as Classic's #666 and #444", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-sidenav-collapse: var(--shade-640);');
    expect(root).toContain('--color-prev-next-disabled: var(--shade-760);');
  });

  it("should draw the hide icon's idle glyph in #aaa over its #555 hover fill, as Classic's watch-now", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-action-ignore-icon: var(--shade-300);');
    expect(root).toContain('--color-action-ignore: var(--shade-700);');
  });

  it("should size the error page after Classic's 404: a 120px status, a 30px title, a 16px help line and a 700px column", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--font-size-error-status: var(--ni-120);');
    expect(root).toContain('--font-size-error-title: var(--ni-30);');
    expect(root).toContain('--font-size-error-help: var(--ni-16);');
    expect(root).toContain('--error-page-width: var(--ni-700);');
    expect(root).toContain('--error-page-fluid-width: 90%;');
  });

  it('should clamp a read-more text at 200px under a 40px shade', async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--clamp-max-height: var(--ni-200);');
    expect(root).toContain('--clamp-shade-height: var(--ni-40);');
  });

  it("should cut a comment at 240px and size its avatar 44px, 14px from the text, a reply's 36px, 10px from it, at every width", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--comment-clamp-height: var(--ni-240);');
    expect(root).toContain('--avatar-size-m: var(--ni-44);');
    expect(root).toContain('--avatar-size-reply: var(--ni-36);');
    expect(root).toContain('--comment-avatar-gap: var(--ni-14);');
    expect(root).toContain('--comment-reply-avatar-gap: var(--ni-10);');
    expect(media).not.toContain('--comment-clamp-height');
    expect(media).not.toContain('--avatar-size-m');
    expect(media).not.toContain('--avatar-size-reply');
    expect(media).not.toContain('--comment-avatar-gap');
    expect(media).not.toContain('--comment-reply-avatar-gap');
  });

  it("should make the text of a comment's form 90px high at least, at every width", async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--editor-text-min-height: var(--ni-90);');
    expect(media).not.toContain('--editor-text-min-height');
  });

  it("should cut a season row's overview on a phone at 60px, three lines, under a 20px shade", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--season-clamp-height: var(--ni-60);');
    expect(root).toContain('--season-clamp-shade: var(--ni-20);');
  });

  it('should make a count button 97px wide at every width', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--stat-min-width: var(--ni-97);');
    expect(media).not.toContain('--stat-min-width');
  });

  it("should colour a poster's Placeholder as its file does", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-poster-placeholder: var(--shade-900);');
    expect(root).toContain(
      '--color-poster-placeholder-glyph: var(--shade-760);',
    );
    expect(root).toContain('--icon-stroke-badge: 2;');

    const file = new DOMParser().parseFromString(posterFile, 'image/svg+xml');
    const glyph = file.querySelector('svg svg');

    expect(SHADES).toContain(
      `--shade-900: ${file.querySelector('rect')?.getAttribute('fill')};`,
    );
    expect(SHADES).toContain(`--shade-760: ${glyph?.getAttribute('stroke')};`);
    expect(glyph?.getAttribute('stroke-width')).toBe('2');
  });

  it("should set the person page's tokens", async () => {
    const [root = '', ...media] = (await compileModes()).split('@media');

    PERSON_TOKENS.forEach(([name, value]) =>
      expect(root).toContain(`--person-${name}: ${value};`)
    );
    expect(
      media.filter((block) => block.includes('--person-period-row-height')),
    ).toEqual([
      expect.stringContaining('--person-period-row-height: var(--ni-34);'),
    ]);
  });

  it('should fill the box behind a photo #555', async () => {
    expect(rootBlock(await compileModes())).toContain(
      '--color-photo-fill: var(--shade-700);',
    );
  });

  it("should colour the list row's Me tag and its striped slots", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-tag-me: #3d8b3d;');
    expect(root).toContain('--color-poster-stack-stripe: var(--shade-850);');
    expect(root).toContain('--color-poster-stack-slot: var(--shade-880);');
  });

  it("should stripe the list row's empty slots at 135deg", async () => {
    expect(rootBlock(await compileModes())).toContain(
      '--poster-stack-stripe-angle: 135deg;',
    );
  });

  it("should ring a VIP owner's avatar on a list row in the VIP colour", async () => {
    expect(rootBlock(await compileModes())).toContain(
      '--color-avatar-ring-vip: var(--color-vip);',
    );
  });

  it('should draw the segment bar as a dark translucent pill, its current segment darker', async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain(
      '--color-segment-bar-border: rgb(255 255 255 / 28%);',
    );
    expect(root).toContain(
      '--color-segment-bar-divider: rgb(255 255 255 / 22%);',
    );
    expect(root).toContain(
      '--color-segment-bar-background: rgb(17 17 17 / 72%);',
    );
    expect(root).toContain('--color-segment-bar-background-current: #0c0c0c;');
  });

  it("should colour a movie's credit scenes tag #111 on #f2f2f2", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-credits-tag-background: #f2f2f2;');
    expect(root).toContain('--color-credits-tag-text: var(--shade-920);');
  });

  it('should size the segment bar 26px with its 1px borders at every width, its text 13px, and 12px on phones', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--line-height-segment-bar: var(--ni-24);');
    expect(root).toContain('--font-size-segment-bar: var(--ni-13);');
    expect(root).toContain('--segment-bar-padding-inline: var(--ni-8);');
    expect(root).toContain('--segment-bar-slash-margin: var(--ni-neg-4);');
    expect(media).toContain('--font-size-segment-bar: var(--ni-12);');
    expect(media).not.toContain('--line-height-segment-bar');
    expect(media).not.toContain('--segment-bar-padding-inline');
    expect(media).not.toContain('--segment-bar-slash-margin');
  });

  it('should colour a menu or popover panel #252525, bordered #3a3a3a over a deep shadow', async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-menu-surface: var(--shade-870);');
    expect(root).toContain('--color-menu-border: #3a3a3a;');
    expect(root).toContain(
      '--shadow-menu-panel: 0 var(--ni-12) var(--ni-32) var(--color-overlay-dark-50);',
    );
  });

  it('should make a menu 210px wide at least, limited to ten rows and a part of the next', async () => {
    const { root, media } = rootAndMedia(await compileModes());

    expect(root).toContain('--dropdown-min-width: var(--ni-210);');
    expect(root).toContain('--dropdown-limit-height: var(--ni-367);');
    expect(media).not.toContain('--dropdown-');
  });

  it("should make a menu's rows 34px high, filled #333 under the pointer", async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--dropdown-row-height: var(--ni-34);');
    expect(root).toContain('--color-menu-fill-raised: var(--shade-840);');
  });

  it('should make the List menu 340px wide and fill its head #2d2d2d, its raised buttons #3a3a3a', async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--list-menu-width: var(--ni-340);');
    expect(root).toContain('--color-list-menu-head: var(--shade-850);');
    expect(root).toContain('--color-list-menu-head-raised: #3a3a3a;');
  });

  it('should fill a control #222 and border it #3b3b3b, #2d2d2d and #5c5c5c while raised, its label #8c8c8c', async () => {
    const root = rootBlock(await compileModes());

    expect(root).toContain('--color-control-fill: var(--shade-880);');
    expect(root).toContain('--color-control-fill-open: var(--shade-850);');
    expect(root).toContain('--color-control-border: #3b3b3b;');
    expect(root).toContain('--color-control-border-open: #5c5c5c;');
    expect(root).toContain('--color-control-label: #8c8c8c;');
  });

  it('should fill the count box #444', async () => {
    expect(rootBlock(await compileModes())).toContain(
      '--color-count-fill: var(--shade-760);',
    );
  });

  it("should colour a comment's tags, each fill a tint of its colour: 27% over the surface, and OP's 80% over the background", async () => {
    const root = rootBlock(await compileModes()).replace(/\s+/g, ' ');

    expect(root).toContain('--color-mark-watched-border: #654075;');
    expect(root).toContain(
      '--color-mark-watched-fill: color-mix( in srgb, var(--color-mark-watched-border) 27%, var(--color-surface) );',
    );
    expect(root).toContain('--color-mark-rating-text: #f46c70;');
    expect(root).toContain(
      '--color-mark-rating-fill: color-mix( in srgb, var(--color-rating-7) 27%, var(--color-surface) );',
    );
    expect(root).toContain('--color-mark-spoiler-text: #ffd68b;');
    expect(root).toContain('--color-mark-spoiler-border: #a07c3a;');
    expect(root).toContain(
      '--color-mark-spoiler-fill: color-mix( in srgb, var(--color-mark-spoiler-border) 27%, var(--color-surface) );',
    );
    expect(root).toContain(
      '--color-mark-op-fill: color-mix( in srgb, var(--color-action-collect) 80%, var(--shade-930) );',
    );
  });

  it("should colour the foot of a comment's field #252525 and its word chip in tints of the success colour, stronger from enough words on", async () => {
    const root = rootBlock(await compileModes()).replace(/\s+/g, ' ');

    expect(root).toContain('--color-editor-foot: var(--shade-870);');
    expect(root).toContain(
      '--color-words-fill: color-mix( in srgb, var(--color-success) 6%, var(--color-editor-foot) );',
    );
    expect(root).toContain(
      '--color-words-border: color-mix( in srgb, var(--color-success) 22%, var(--color-control-border) );',
    );
    expect(root).toContain(
      '--color-words-enough-fill: color-mix( in srgb, var(--color-success) 17%, var(--color-editor-foot) );',
    );
    expect(root).toContain(
      '--color-words-enough-border: color-mix( in srgb, var(--color-success) 55%, var(--color-control-border) );',
    );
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
