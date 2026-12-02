import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { render } from '@testing-library/svelte';
import IconAlignLeft from '@tabler/icons-svelte/icons/align-left';
import { describe, expect, it } from 'vitest';
import ItemCountStat from './ItemCountStat.svelte';

const stat = () => countStat('Items');

describe('section: ItemCountStat', () => {
  it('should group the count', () => {
    render(ItemCountStat, { props: { itemCount: 1234 } });

    expect(stat()).toHaveTextContent(/^1,234 Items$/);
  });

  it('should show a count of zero', () => {
    render(ItemCountStat, { props: { itemCount: 0 } });

    expect(stat()).toHaveTextContent(/^0 Items$/);
  });

  it('should use the singular for one item', () => {
    render(ItemCountStat, { props: { itemCount: 1 } });

    expect(countStat('Item')).toHaveTextContent(/^1 Item$/);
  });

  it('should word the count by the unit it is given', () => {
    render(ItemCountStat, { props: { itemCount: 9, unit: 'shows' } });

    expect(countStat('shows')).toHaveTextContent(/^9 shows$/);
  });

  it('should mark the label wide only when asked', () => {
    render(ItemCountStat, { props: { itemCount: 2, wideLabel: true } });

    expect(stat()).toHaveAttribute('data-label', 'wide');
  });

  it('should leave the label unmarked by default', () => {
    render(ItemCountStat, { props: { itemCount: 2 } });

    expect(stat()).not.toHaveAttribute('data-label');
  });

  it('should draw the file glyph by default', () => {
    render(ItemCountStat, { props: { itemCount: 2 } });

    expect(glyphClasses(stat())).toEqual([
      expect.stringContaining('tabler-icon-file'),
    ]);
  });

  it('should draw the glyph it is given', () => {
    render(ItemCountStat, { props: { itemCount: 2, icon: IconAlignLeft } });

    expect(glyphClasses(stat())).toEqual([
      expect.stringContaining('tabler-icon-align-left'),
    ]);
  });

  it('should draw the larger glyph when asked', () => {
    render(ItemCountStat, { props: { itemCount: 2, size: 'lg' } });

    expect(stat()).toHaveAttribute('data-size', 'lg');
  });

  it('should keep the default glyph size unmarked', () => {
    render(ItemCountStat, { props: { itemCount: 2 } });

    expect(stat()).not.toHaveAttribute('data-size');
  });
});
