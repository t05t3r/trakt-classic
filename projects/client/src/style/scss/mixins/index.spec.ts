import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileStringAsync } from 'sass-embedded';
import { describe, expect, it } from 'vitest';

const compileRule = async (body: string) => {
  const { css } = await compileStringAsync(
    `@use 'index' as *; a { ${body} }`,
    {
      url: pathToFileURL(join(import.meta.dirname, 'spec.scss')),
      style: 'compressed',
    },
  );

  return css;
};

const includeMixin = (mixin: string) =>
  compileRule(`@include ${mixin} { color: red; }`);

const CONTROL_FONT = [
  'a{font-family:var(--font-family-body);',
  'font-size:var(--font-size-button);',
  'font-weight:var(--font-weight-body);',
  'line-height:var(--line-height-text);',
];

const CONTROL_FRAME = [
  'box-sizing:border-box;',
  'min-height:var(--control-height);',
  'padding-block:var(--ni-6);',
  'border:var(--ni-1) solid rgba(0,0,0,0);',
  'border-radius:var(--border-radius-l);',
];

const CONTROL_FADE = [
  'transition:background-color var(--transition-default),',
  'border-color var(--transition-default),',
  'color var(--transition-default);',
];

const FOCUS_RING_LAYER = [
  'content:"";',
  'position:absolute;',
  'inset:var(--ni-0);',
  'z-index:var(--layer-raised);',
  'border-radius:inherit;',
  'outline:var(--border-thickness-xs) solid var(--color-focus-ring);',
  'outline-offset:var(--ni-neg-3);',
  'box-shadow:inset 0 0 0 var(--focus-ring-room) var(--color-focus-ring-edge);',
  'pointer-events:none',
].join('');

describe('style: mixins', () => {
  it('should apply for-short-viewport at heights up to and including 256px', async () => {
    expect(await includeMixin('for-short-viewport')).toBe(
      '@media(max-height: 256px){a{color:red}}',
    );
  });

  it('should apply for-tablet-sm-and-above at widths from 768px up', async () => {
    expect(await includeMixin('for-tablet-sm-and-above')).toBe(
      '@media(min-width: 768px){a{color:red}}',
    );
  });

  it('should apply for-desktop-and-below at widths up to and including 1024px', async () => {
    expect(await includeMixin('for-desktop-and-below')).toBe(
      '@media(max-width: 1024px){a{color:red}}',
    );
  });

  it('should apply for-desktop-lg-and-below at widths up to and including 1200px', async () => {
    expect(await includeMixin('for-desktop-lg-and-below')).toBe(
      '@media(max-width: 1200px){a{color:red}}',
    );
  });

  it('should set the property to the colour of each episode type', async () => {
    expect(
      await compileRule('@include episode-type-color(background-color);'),
    ).toBe(
      [
        'a[data-type=series_premiere]{background-color:var(--color-episode-series-premiere)}',
        'a[data-type=season_premiere]{background-color:var(--color-episode-season-premiere)}',
        'a[data-type=mid_season_premiere]{background-color:var(--color-episode-midseason-premiere)}',
        'a[data-type=mid_season_finale]{background-color:var(--color-episode-midseason-finale)}',
        'a[data-type=season_finale]{background-color:var(--color-episode-season-finale)}',
        'a[data-type=series_finale]{background-color:var(--color-episode-series-finale)}',
      ].join(''),
    );
  });

  it("should draw a caption tag's box as one line of a label's height, cut with an ellipsis where it has no more room, with hooks left to the caller for its bottom margin and its alignment", async () => {
    expect(await compileRule('@include caption-tag-box;')).toBe(
      [
        'a{display:inline-block;',
        'box-sizing:border-box;',
        'max-inline-size:100%;',
        'margin-block:var(--ni-0) var(--caption-tag-margin-block-end, var(--ni-5));',
        'margin-inline:var(--ni-0) var(--ni-5);',
        'padding-inline:var(--ni-5);',
        'border-radius:var(--border-radius-s);',
        'overflow-x:clip;',
        'color:var(--color-text-primary);',
        'line-height:var(--label-height);',
        'text-overflow:ellipsis;',
        'white-space:nowrap;',
        'vertical-align:var(--caption-tag-vertical-align, baseline);',
        'font-family:var(--font-family-heading);',
        'font-size:var(--font-size-label);',
        'font-weight:var(--font-weight-heading)}',
      ].join(''),
    );
  });

  it('should place a caption at the start of the foot of its art, with the same gutter left at its end', async () => {
    expect(await compileRule('@include art-caption-place;')).toBe(
      [
        'a{position:absolute;',
        'inset-block-end:var(--art-caption-inset-block);',
        'inset-inline-start:var(--art-caption-inset-inline);',
        'max-inline-size:calc(100% - var(--art-caption-inset-inline) - var(--art-caption-inset-inline))}',
      ].join(''),
    );
  });

  it("should draw an outlined label's box as one line, as high as a caption tag, its border included, with the same corner", async () => {
    expect(await compileRule('@include outlined-label-box;')).toBe(
      [
        'a{display:inline-flex;',
        'column-gap:var(--ni-4);',
        'align-items:center;',
        'box-sizing:border-box;',
        'height:var(--label-height);',
        'border:var(--border-thickness-xxs) solid;',
        'border-radius:var(--border-radius-s);',
        'white-space:nowrap;',
        'font-family:var(--font-family-heading);',
        'font-size:var(--font-size-label);',
        'font-weight:var(--font-weight-heading)}',
      ].join(''),
    );
  });

  it("should set Classic's label type", async () => {
    expect(await compileRule('@include label-font;')).toBe(
      [
        'a{font-family:var(--font-family-heading);',
        'font-size:var(--font-size-label);',
        'font-weight:var(--font-weight-heading)}',
      ].join(''),
    );
  });

  it('should set a muted heading label: small, uppercase and in the help colour', async () => {
    expect(await compileRule('@include muted-heading-label;')).toBe(
      [
        'a{color:var(--color-text-help);',
        'font-family:var(--font-family-heading);',
        'font-size:var(--font-size-heading-muted);',
        'font-weight:var(--font-weight-heading);',
        'text-transform:uppercase}',
      ].join(''),
    );
  });

  it('should set the sidenav heading look: heavy, small, uppercase and in the muted heading colour', async () => {
    expect(await compileRule('@include sidenav-heading-look;')).toBe(
      [
        'a{font-family:var(--font-family-heading);',
        'font-weight:var(--font-weight-heading-heavy);',
        'color:var(--color-text-heading-muted);',
        'font-size:var(--font-size-heading-muted);',
        'line-height:var(--line-height-heading);',
        'text-transform:uppercase}',
      ].join(''),
    );
  });

  it("should draw a menu's panel, 2px from its trigger on either side, and 5px short of its end when inset", async () => {
    expect(await compileRule('@include menu-panel-look;')).toBe(
      [
        'a{border:var(--ni-1) solid var(--color-menu-border);',
        'border-radius:var(--border-radius-l);',
        'background:var(--color-menu-surface);',
        'box-shadow:var(--shadow-menu-panel)}',
        'a[data-side=bottom]{margin-block-start:var(--ni-2)}',
        'a[data-side=top]{margin-block-end:var(--ni-2)}',
        'a[data-end-inset][data-align=end]{margin-inline-end:var(--ni-5)}',
      ].join(''),
    );
  });

  it("should draw a menu divider: a thin rule in the divider's colour, 9px above and below", async () => {
    expect(await compileRule('@include menu-divider;')).toBe(
      [
        'a{margin-block:var(--ni-9);',
        'border-block-start:var(--border-thickness-xxs) solid var(--divider-rule)}',
      ].join(''),
    );
  });

  it("should draw a frame in its caller's fill, radius and shadow at rest, with the same glow", async () => {
    const css = await compileRule(
      '@include glowing-field($fill: red, $radius: 1px, $rest-shadow: none);',
    );

    expect(css).toContain(
      'a{border:var(--ni-1) solid var(--color-control-border);border-radius:1px;background:red;box-shadow:none}',
    );
    expect(css).toContain(
      'box-shadow:var(--shadow-inset-input),var(--shadow-accent-glow)}',
    );
  });

  it('should hang a rank half its height over the top edge, above the art', async () => {
    expect(await compileRule('@include rank-overhang;')).toBe(
      [
        'a{position:absolute;',
        'inset-block-start:var(--ni-neg-11);',
        'z-index:var(--layer-raised)}',
      ].join(''),
    );
  });

  it("should draw an external chip in a control's frame and font, its colours swapped under a mouse hover", async () => {
    expect(await compileRule('@include external-chip;')).toBe(
      [
        ...CONTROL_FONT,
        ...CONTROL_FRAME,
        'border-color:var(--color-external-chip-background);',
        'background:var(--color-external-chip-background);',
        'color:var(--color-external-chip-text);',
        'text-decoration:none;',
        'transition:background-color var(--transition-default),color var(--transition-default)}',
        '@media(hover: hover)and (pointer: fine){a:hover{',
        'background:var(--color-external-chip-background-hover);',
        'color:var(--color-external-chip-text-hover)}}',
      ].join(''),
    );
  });

  it("should keep a title link's own text colour, underlined under a mouse hover", async () => {
    expect(await compileRule('@include inherited-link-style;')).toBe(
      [
        'a{color:inherit;text-decoration:none}',
        '@media(hover: hover)and (pointer: fine){a:hover{text-decoration:underline}}',
      ].join(''),
    );
  });

  it('should underline only the part of a title link it is given', async () => {
    expect(await compileRule("@include inherited-link-style('.name');")).toBe(
      [
        'a{color:inherit;text-decoration:none}',
        '@media(hover: hover)and (pointer: fine){a:hover .name{text-decoration:underline}}',
      ].join(''),
    );
  });

  it('should draw a content link as a title link in the link colour', async () => {
    const titleLink = await compileRule('@include inherited-link-style;');

    expect(await compileRule('@include content-link-style;')).toBe(
      `${titleLink}a{color:var(--color-link)}`,
    );
  });

  it('should underline a content link at rest when asked', async () => {
    const titleLink = await compileRule('@include inherited-link-style;');

    expect(
      await compileRule('@include content-link-style($underlined: true);'),
    ).toBe(
      `${titleLink}a{color:var(--color-link);text-decoration:underline}`,
    );
  });

  it('should set a quote off by a line at its start', async () => {
    expect(await compileRule('@include quote-style;')).toBe(
      'a{margin-inline:var(--ni-0);padding-inline-start:var(--ni-10);border-inline-start:var(--border-thickness-xs) solid var(--color-border-strong)}',
    );
  });

  it('should space a block of a text from the next, and the last from nothing', async () => {
    expect(await compileRule('@include markdown-block-gap;')).toBe(
      'a{margin-block:var(--ni-0) var(--ni-10)}a:last-child{margin-block-end:var(--ni-0)}',
    );
  });

  it('should fade a tinted link to the link colour under a mouse hover, with no underline', async () => {
    expect(await compileRule('@include tinted-link-style;')).toBe(
      [
        'a{text-decoration:none;transition:color var(--transition-default)}',
        '@media(hover: hover)and (pointer: fine){a:hover{color:var(--color-link)}}',
      ].join(''),
    );
  });

  it('should fade a tinted link to the hover colour it is given', async () => {
    expect(await compileRule('@include tinted-link-style(var(--hover));')).toBe(
      [
        'a{text-decoration:none;transition:color var(--transition-default)}',
        '@media(hover: hover)and (pointer: fine){a:hover{color:var(--hover)}}',
      ].join(''),
    );
  });

  it('should set the heavy heading font', async () => {
    expect(await compileRule('@include heavy-heading-font;')).toBe(
      'a{font-family:var(--font-family-heading);font-weight:var(--font-weight-heading-heavy)}',
    );
  });

  it('should set an inline box no wider than its container, top-aligned on the line', async () => {
    expect(await compileRule('@include clipped-inline-box;')).toBe(
      'a{display:inline-block;max-width:100%;vertical-align:top}',
    );
  });

  it('should draw the focus ring outside the box, white with a black edge on both sides', async () => {
    expect(await compileRule('@include focus-ring;')).toBe(
      [
        'a{outline:var(--border-thickness-xs) solid var(--color-focus-ring);',
        'outline-offset:var(--ni-1);',
        'box-shadow:0 0 0 var(--focus-ring-room) var(--color-focus-ring-edge)}',
      ].join(''),
    );
  });

  it('should draw the focus ring as a layer inside the box it covers, rounded as the box, letting presses through', async () => {
    expect(await compileRule('@include focus-ring-layer;')).toBe(
      `a{${FOCUS_RING_LAYER}}`,
    );
  });

  it('should draw the focus ring inside the box alone, with neither the outside ring nor its lift', async () => {
    expect(await compileRule('@include inset-focus-ring;')).toBe(
      [
        'a:focus-visible{outline:none;box-shadow:none;z-index:auto}',
        `a:focus-visible::after{${FOCUS_RING_LAYER}}`,
      ].join(''),
    );
  });

  it('should draw no part of the focus ring', async () => {
    expect(await compileRule('@include no-focus-ring;')).toBe(
      'a{outline:none;box-shadow:none}',
    );
  });

  it("should hold the focus ring's room inside a box that clips, moving nothing around it", async () => {
    expect(await compileRule('@include focus-ring-room;')).toBe(
      [
        'a{margin:var(--focus-ring-room-negative);',
        'padding:var(--focus-ring-room)}',
      ].join(''),
    );
  });

  it("should hold the focus ring's room on the one side it is given", async () => {
    expect(await compileRule('@include focus-ring-room(inline-end);')).toBe(
      [
        'a{margin-inline-end:var(--focus-ring-room-negative);',
        'padding-inline-end:var(--focus-ring-room)}',
      ].join(''),
    );
  });

  it('should set a link that can wrap as one box, no wider than its container, which breaks a long word', async () => {
    expect(await compileRule('@include wrapping-link;')).toBe(
      'a{display:inline-block;max-inline-size:100%;overflow-wrap:anywhere}',
    );
  });

  it('should set a grid of the columns it is given, half a gutter past its container', async () => {
    expect(await compileRule('@include gutter-grid(var(--columns));')).toBe(
      [
        'a{display:grid;',
        'grid-template-columns:repeat(var(--columns), minmax(var(--grid-column-track-min), var(--grid-column-track-max)));',
        'margin-inline:var(--gutter-half-negative)}',
      ].join(''),
    );
  });

  it("should hide a row's control with a mouse, fading it in under the pointer and showing it at once for a keyboard focus", async () => {
    expect(await compileRule("@include row-control-on-hover('.control');"))
      .toBe(
        [
          '@media(hover: hover)and (pointer: fine){',
          'a:not(:has(:focus-visible)) .control{transition:opacity var(--transition-default)}',
          'a:not(:hover,:has(:focus-visible)) .control{opacity:0}}',
        ].join(''),
      );
  });

  it('should set phone cells gutterless', async () => {
    expect(await compileRule("@include phone-gutterless-cells('.cell');"))
      .toBe('@media(max-width: 767px){a .cell{padding-inline:var(--ni-0)}}');
  });

  it('should take no block of other phone rules', async () => {
    await expect(
      compileRule("@include phone-gutterless-cells('.cell') { color: red; }"),
    ).rejects.toThrow("Mixin doesn't accept a content block.");
  });

  it("should set phone poster cells gutterless, with room for a title's focus ring and a divider before each even cell", async () => {
    expect(await compileRule("@include phone-poster-cells('.cell');")).toBe(
      [
        '@media(max-width: 767px){a .cell{padding-inline:var(--ni-0)}}',
        '@media(max-width: 767px){a .cell{--poster-card-titles-padding: var(--focus-ring-room)}}',
        '@media(max-width: 767px){a .cell:nth-child(even){',
        '--poster-card-divider: var(--border-thickness-xxs) solid var(--color-border-subtle);',
        '--poster-card-divider-offset: var(--ni-neg-1)}}',
      ].join(''),
    );
  });

  it("should set phone poster cells gutterless, with room for a title's focus ring and no divider", async () => {
    expect(
      await compileRule(
        "@include phone-poster-cells('.cell', $divider: false);",
      ),
    ).toBe(
      [
        '@media(max-width: 767px){a .cell{padding-inline:var(--ni-0)}}',
        '@media(max-width: 767px){a .cell{--poster-card-titles-padding: var(--focus-ring-room)}}',
      ].join(''),
    );
  });

  it("should set a heading's lead glyph at the width it is given, on the heading's line", async () => {
    expect(await compileRule('@include heading-glyph(var(--width));')).toBe(
      [
        'a{width:var(--width);',
        'height:var(--icon-size-heading);',
        'margin-inline-end:var(--ni-10);',
        'stroke-width:var(--icon-stroke-chrome);',
        'vertical-align:top}',
      ].join(''),
    );
  });

  it.each([
    {
      scenario: "a button's size by default",
      args: '',
      size: 'icon-size-button',
    },
    {
      scenario: 'the size it is given',
      args: '(var(--icon-size-control))',
      size: 'icon-size-control',
    },
  ])(
    "should draw a control's glyph at $scenario, with the chrome stroke",
    async ({ args, size }) => {
      expect(await compileRule(`@include control-glyph${args};`)).toBe(
        [
          `a{width:var(--${size});`,
          `height:var(--${size});`,
          'stroke-width:var(--icon-stroke-chrome)}',
        ].join(''),
      );
    },
  );

  it("should fade a control's fill, border and text", async () => {
    expect(await compileRule('@include control-fade;')).toBe(
      `a{${CONTROL_FADE.join('').replace(/;$/, '}')}`,
    );
  });

  it('should style a control the same open and under a mouse hover', async () => {
    expect(await includeMixin('for-raised')).toBe(
      [
        'a[aria-expanded=true]{color:red}',
        '@media(hover: hover)and (pointer: fine){a:hover{color:red}}',
      ].join(''),
    );
  });

  it('should fade a rating button to the link colour, open and under a mouse hover, unless it refuses input', async () => {
    expect(await compileRule('@include rating-trigger;')).toBe(
      [
        'a{transition:color var(--transition-default)}',
        'a:not([aria-disabled=true])[aria-expanded=true]{color:var(--color-link)}',
        '@media(hover: hover)and (pointer: fine){',
        'a:not([aria-disabled=true]):hover{color:var(--color-link)}}',
      ].join(''),
    );
  });

  it('should style a control the same under the keyboard focus and a mouse hover', async () => {
    expect(await includeMixin('for-highlighted')).toBe(
      [
        'a:focus-visible{color:red}',
        '@media(hover: hover)and (pointer: fine){a:hover{color:red}}',
      ].join(''),
    );
  });

  it.each([
    {
      scenario: "an icon button's size by default",
      args: '',
      size: 'icon-button-size',
    },
    {
      scenario: 'the size it is given',
      args: '(var(--icon-button-size-navbar))',
      size: 'icon-button-size-navbar',
    },
  ])(
    'should draw the square box of a control that is its icon alone at $scenario',
    async ({ args, size }) => {
      expect(await compileRule(`@include icon-control${args};`)).toBe(
        [
          'a{',
          ...CONTROL_FADE,
          'display:grid;flex-shrink:0;place-items:center;',
          `width:var(--${size});height:var(--${size});`,
          'border-radius:var(--border-radius-l)}',
        ].join(''),
      );
    },
  );

  it.each([
    {
      scenario: "an icon button's box by default",
      args: '',
      offset: 'calc((var(--icon-size-button) - var(--icon-button-size))/2)',
    },
    {
      scenario: 'the box it is given',
      args: 'var(--room), var(--box)',
      offset: 'calc((var(--room) - var(--box))/2)',
    },
  ])(
    'should offset $scenario by half their difference',
    async ({ args, offset }) => {
      expect(await compileRule(`margin: centred-offset(${args});`)).toBe(
        `a{margin:${offset}}`,
      );
    },
  );

  it.each([
    {
      scenario: "a text button's glyph by default",
      args: '',
      room: '--icon-size-button',
      box: '--icon-button-size',
    },
    {
      scenario: 'the room it is given, with the box it is given',
      args: '(var(--room), var(--box))',
      room: '--room',
      box: '--box',
    },
  ])(
    'should hang the box of a control that is its icon alone past $scenario, with its focus ring inside it on phones',
    async ({ args, room, box }) => {
      expect(await compileRule(`@include hanging-icon-control${args};`)).toBe(
        [
          'a{',
          ...CONTROL_FADE,
          'display:grid;flex-shrink:0;place-items:center;',
          `width:var(${box});height:var(${box});`,
          'border-radius:var(--border-radius-l);',
          `margin:calc((var(${room}) - var(${box}))/2)}`,
          '@media(max-width: 767px){a{position:relative}',
          'a:focus-visible{outline:none;box-shadow:none;z-index:auto}',
          `a:focus-visible::after{${FOCUS_RING_LAYER}}}`,
        ].join(''),
      );
    },
  );

  it('should hang a small icon button past the room it is given in a text, its glyph lit under a mouse hover while it takes input and dimmed while inert', async () => {
    const reset = await compileRule('@include button-reset;');
    const box = await compileRule(
      '@include hanging-icon-control(var(--room), var(--icon-button-size-inline));',
    );

    expect(await compileRule('@include inline-icon-control(var(--room));'))
      .toBe(
        [
          `${reset.slice(0, -1)};${box.slice('a{'.length)}`,
          'a :global(svg){width:var(--icon-size-inline);',
          'height:var(--icon-size-inline);',
          'stroke-width:var(--icon-stroke-chrome)}',
          'a:global(.is-inert){opacity:var(--action-blocked-opacity);cursor:not-allowed}',
          'a:global(.is-inert):focus-visible{opacity:1}',
          '@media(hover: hover)and (pointer: fine){',
          'a:not(:global(.is-inert)):hover{color:var(--color-text-primary)}}',
        ].join(''),
      );
  });

  it('should fill the box of a raised control that is its icon alone, as its surface asks or as any control', async () => {
    expect(await compileRule('@include icon-control-raised;')).toBe(
      [
        'a{background:var(--icon-control-raised-fill, var(--color-control-fill-open));',
        'color:var(--color-text-primary)}',
      ].join(''),
    );
  });

  it('should frame a control at the control height inside a border, its colours and its inline padding left to the caller', async () => {
    expect(await compileRule('@include control-frame;')).toBe(
      `a{${CONTROL_FRAME.join('').replace(/;$/, '}')}`,
    );
  });

  it("should draw a bordered control's box in the control frame", async () => {
    expect(await compileRule('@include control-box;')).toBe(
      [
        'a{',
        ...CONTROL_FRAME,
        'border-color:var(--color-control-border);',
        'background:var(--color-control-fill)}',
      ].join(''),
    );
  });

  it("should light a raised control box's border and fill", async () => {
    expect(await compileRule('@include control-box-raised;')).toBe(
      [
        'a{border-color:var(--color-control-border-open);',
        'background:var(--color-control-fill-open)}',
      ].join(''),
    );
  });

  it('should start a text button with its glyph, 10px after its edge and 6px before what follows, sizing an svg alone, in the colour the caller sets', async () => {
    expect(await compileRule("@include leading-glyph('.glyph');")).toBe(
      [
        'a{padding-inline:var(--ni-10) var(--dropdown-padding-inline)}',
        'a .glyph{display:flex;',
        'margin-inline-end:var(--ni-6)}',
        'a .glyph:is(:global(svg)),a .glyph :global(svg){',
        'width:var(--icon-size-button);',
        'height:var(--icon-size-button);',
        'stroke-width:var(--icon-stroke-chrome)}',
      ].join(''),
    );
  });

  it("should draw a trigger's caret at its size in the label colour, never squeezed, its fade left to its class", async () => {
    expect(await compileRule('@include trigger-caret;')).toBe(
      [
        'a{flex-shrink:0;',
        'width:var(--icon-size-trigger-caret);',
        'height:var(--icon-size-trigger-caret);',
        'color:var(--color-control-label)}',
      ].join(''),
    );
  });

  it('should draw a field that glows while it, or a field inside it, takes text, over an outline for forced colours', async () => {
    expect(await compileRule('@include glowing-field;')).toBe(
      [
        'a{border:var(--ni-1) solid var(--color-control-border);',
        'border-radius:var(--border-radius-l);',
        'background:var(--color-control-fill);',
        'box-shadow:var(--shadow-inset-input)}',
        'a:focus:read-write,a:has(:global(:focus:read-write)){',
        'border-color:var(--color-control-border-open);',
        'outline:var(--border-thickness-xs) solid rgba(0,0,0,0);',
        'box-shadow:var(--shadow-inset-input),var(--shadow-accent-glow)}',
      ].join(''),
    );
  });

  it("should lay a field's glyph over its start at the given inset, letting presses through", async () => {
    expect(await compileRule('@include field-glyph(var(--inset));')).toBe(
      [
        'a{width:var(--icon-size-button);',
        'height:var(--icon-size-button);',
        'stroke-width:var(--icon-stroke-chrome);',
        'position:absolute;',
        'inset-block:var(--ni-0);',
        'inset-inline-start:var(--inset);',
        'margin-block:auto;',
        'color:var(--color-control-label);',
        'pointer-events:none}',
      ].join(''),
    );
  });

  it("should draw a field's placeholder in the help colour, undimmed", async () => {
    expect(await compileRule('@include field-placeholder;')).toBe(
      'a::placeholder{color:var(--color-text-help);opacity:1}',
    );
  });

  it('should fill an accent button inside a transparent border, fading darker under a mouse hover while it takes input and has nothing open', async () => {
    expect(await compileRule('@include accent-button;')).toBe(
      [
        ...CONTROL_FONT,
        ...CONTROL_FRAME,
        ...CONTROL_FADE,
        'padding-inline:var(--dropdown-padding-inline);',
        'background:var(--color-accent);',
        'color:var(--color-text-primary);',
        'text-align:center;',
        'text-decoration:none;',
        'cursor:pointer}',
        '@media(hover: hover)and (pointer: fine){',
        'a:hover:not([aria-disabled=true],[aria-expanded=true]){background:var(--color-accent-hover)}}',
      ].join(''),
    );
  });

  it.each([
    { scenario: '24px by default', args: '', height: '--ni-24' },
    {
      scenario: 'the height it is given',
      args: '(var(--height))',
      height: '--height',
    },
  ])(
    'should position a control and widen its press area to $scenario, centred on it',
    async ({ args, height }) => {
      expect(await compileRule(`@include hit-area${args};`)).toBe(
        [
          'a{position:relative}',
          'a::before{content:"";',
          'position:absolute;',
          'inset-block-start:50%;',
          'inset-inline:var(--ni-0);',
          `block-size:var(${height});`,
          'transform:translateY(-50%)}',
        ].join(''),
      );
    },
  );

  it('should draw the action of an empty or error box as a content link underlined at rest, one box with a press area 24px high', async () => {
    const link = await compileRule(
      '@include content-link-style($underlined: true);',
    );
    const pressArea = await compileRule('@include hit-area(var(--ni-24));');

    expect(await compileRule('@include box-action;')).toBe(
      `${link.slice(0, -1)};${
        pressArea.slice('a{'.length)
      }a{display:inline-block}`,
    );
  });

  it("should make a glyph trigger's rounded box as high as a control, hang it past its glyph, 5px on both inline sides, and fill it while raised", async () => {
    expect(await compileRule('@include glyph-trigger-box;')).toBe(
      [
        'a{box-sizing:border-box;',
        'height:var(--control-height);',
        'margin-block:calc((var(--icon-size-control) - var(--control-height))/2);',
        'margin-inline:var(--ni-neg-5);',
        'padding-inline:var(--ni-5);',
        'border-radius:var(--border-radius-l)}',
        'a[aria-expanded=true]{background:var(--color-control-fill-open)}',
        '@media(hover: hover)and (pointer: fine){',
        'a:hover{background:var(--color-control-fill-open)}}',
      ].join(''),
    );
  });

  it("should set a list toolbar's stats: their type, their gap, and on phones the toolbar's glyph size and glyph gap", async () => {
    expect(await compileRule('@include toolbar-stats;')).toBe(
      [
        'a{--count-stat-font-size: var(--font-size-subnav-stat);',
        'gap:var(--toolbar-stat-gap)}',
        '@media(max-width: 767px){a{',
        '--count-stat-glyph-size: var(--icon-size-toolbar-stat);',
        '--count-stat-gap: var(--toolbar-stat-glyph-gap)}}',
      ].join(''),
    );
  });

  it("should fade the fill a mouse hover gives a reaction panel's row or emoji", async () => {
    expect(await compileRule('@include reaction-choice;')).toContain(
      CONTROL_FADE.join(''),
    );
  });

  it("should size a control's pending spinner at the control icon size, with the chrome stroke", async () => {
    expect(await compileRule('@include control-spinner;')).toBe(
      [
        'a{--pending-spinner-size: var(--icon-size-control);',
        '--pending-spinner-stroke: var(--icon-stroke-chrome)}',
      ].join(''),
    );
  });

  it("should span the summary info column's columns, ending at the grid's end, from the small tablet up", async () => {
    expect(await compileRule('@include summary-info-column;')).toBe(
      [
        '@media(min-width: 768px)and (max-width: 991px){',
        'a{grid-column:span var(--summary-info-column-span-tablet)/-1}}',
        '@media(min-width: 992px){',
        'a{grid-column:span var(--summary-info-column-span-desktop)/-1}}',
      ].join(''),
    );
  });

  it("should ring an avatar round, in the avatar ring's colour by default", async () => {
    expect(await compileRule('@include ringed-avatar;')).toBe(
      [
        'a{box-sizing:border-box;',
        'overflow:hidden;',
        'border:var(--avatar-ring) solid var(--color-avatar-ring);',
        'border-radius:var(--border-radius-round);',
        'background:var(--color-avatar-ring)}',
      ].join(''),
    );
  });

  it('should ring an avatar in the colour it is given', async () => {
    expect(await compileRule('@include ringed-avatar(var(--ring));')).toContain(
      'border:var(--avatar-ring) solid var(--ring);',
    );
  });

  it('should ring an avatar at the width it is given', async () => {
    expect(
      await compileRule(
        '@include ringed-avatar(var(--ring), var(--avatar-ring-l));',
      ),
    ).toContain('border:var(--avatar-ring-l) solid var(--ring);');
  });

  it('should fill an avatar in the colour it is given', async () => {
    expect(
      await compileRule(
        '@include ringed-avatar(var(--ring), var(--avatar-ring-l), var(--fill));',
      ),
    ).toContain('background:var(--fill)}');
  });

  it('should dim a watched item, in full at once under the focus and after a fade under a mouse hover', async () => {
    expect(await compileRule('@include watched-fade;')).toBe(
      [
        'a{opacity:var(--watched-fade-opacity);transition:opacity var(--transition-default)}',
        'a:focus-within{opacity:1;transition:none}',
        '@media(hover: hover)and (pointer: fine){a:hover{opacity:1}}',
      ].join(''),
    );
  });

  it('should dim a blocked control under a not-allowed cursor, in full while it has keyboard focus', async () => {
    expect(await compileRule('@include blocked-control;')).toBe(
      [
        'a{opacity:var(--action-blocked-opacity);cursor:not-allowed}',
        'a:focus-visible{opacity:1}',
      ].join(''),
    );
  });

  it('should dim a box whose part takes the focus and the cursor', async () => {
    expect(
      await compileRule(
        "@include blocked-control(':has(:focus-visible)', $cursor: null);",
      ),
    ).toBe(
      [
        'a{opacity:var(--action-blocked-opacity)}',
        'a:has(:focus-visible){opacity:1}',
      ].join(''),
    );
  });

  it("should set a section's surface as a flow root", async () => {
    expect(await compileRule('@include section-surface;')).toBe(
      'a{display:flow-root;background:var(--color-surface)}',
    );
  });

  // Shown, the standard bar has a thumb of its own.
  const shownScrollbar = (selector: string) =>
    [
      `${selector}{--scrollbar-track: var(--color-scrollbar-track);`,
      '--scrollbar-thumb: var(--color-scrollbar-thumb);',
      '--scrollbar-thumb-hover: var(--color-scrollbar-thumb-hover)}',
      '@supports not selector(::-webkit-scrollbar){',
      `${selector}{--scrollbar-thumb: var(--color-scrollbar-thumb-standard)}}`,
    ].join('');

  it('should draw a thin scrollbar, clear until a mouse is over its scroller or a focus shows in it', async () => {
    expect(await compileRule('@include thin-scrollbar;')).toBe(
      [
        'a{--scrollbar-track: transparent;--scrollbar-thumb: transparent;',
        '--scrollbar-thumb-hover: transparent}',
        '@media(hover: hover)and (pointer: fine){',
        `${shownScrollbar('a:hover')}}`,
        shownScrollbar('a:is(:focus-visible,:has(:global(:focus-visible)))'),
        'a::-webkit-scrollbar{width:var(--ni-6);height:var(--ni-6)}',
        'a::-webkit-scrollbar-track{border-radius:var(--border-radius-pill);',
        'background:var(--scrollbar-track)}',
        'a::-webkit-scrollbar-thumb{border-radius:var(--border-radius-pill);',
        'background:var(--scrollbar-thumb)}',
        'a::-webkit-scrollbar-thumb:hover{background:var(--scrollbar-thumb-hover)}',
        '@supports not selector(::-webkit-scrollbar){a{scrollbar-width:thin;',
        'scrollbar-color:var(--scrollbar-thumb) var(--scrollbar-track)}}',
      ].join(''),
    );
  });

  it('should set a positioned strip that scrolls across with its scrollbar hidden', async () => {
    expect(await compileRule('@include scroll-strip;')).toBe(
      'a{position:relative;overflow-x:auto;scrollbar-width:none}',
    );
  });
});
