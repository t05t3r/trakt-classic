import { compileStyle } from '#test/beds/css/compileStyle.ts';
import { describe, expect, it } from 'vitest';

describe('style: classic layout', () => {
  it('should ring whatever holds the visible focus, lifted over what it touches and with its room kept in view', async () => {
    expect(await compileStyle('layout/classic.scss', 'compressed')).toContain(
      [
        ':focus-visible:where(:not([role=dialog],[role=menu])){',
        'outline:var(--border-thickness-xs) solid var(--color-focus-ring);',
        'outline-offset:var(--ni-1);',
        'box-shadow:0 0 0 var(--focus-ring-room) var(--color-focus-ring-edge);',
        'scroll-margin:var(--focus-ring-room);',
        'z-index:var(--layer-base)}',
      ].join(''),
    );
  });

  it("should draw no ring on a dialog's or a menu's own box", async () => {
    expect(await compileStyle('layout/classic.scss', 'compressed')).toContain(
      '[role=dialog]:focus-visible,[role=menu]:focus-visible{outline:none}',
    );
  });
});
