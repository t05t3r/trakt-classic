import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { buttonSnippet } from '#test/beds/buttons/buttonSnippet.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { controlledBy } from '#test/beds/dom/controlledBy.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import OptionsRow from './OptionsRow.svelte';
import type { OptionsRowProps } from './OptionsRowProps.ts';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  tablet: WELL_KNOWN_MEDIA_QUERY.tabletSmallAndBelow,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

function renderRow(overrides: Partial<OptionsRowProps> = {}) {
  const { container } = render(OptionsRow, {
    props: {
      foldAt: 'tabletSmallAndBelow',
      start: buttonSnippet('Department'),
      pinned: { control: buttonSnippet('Pinned'), foldedSide: 'end' },
      stats: buttonSnippet('Share'),
      options: buttonSnippet('Sort'),
      end: buttonSnippet('Eye'),
      ...overrides,
    },
  });

  return assertDefined(container.querySelector('.trakt-options-row'));
}

const button = (name: string) => screen.getByRole('button', { name });
const isPinnedInPanel = () =>
  assertDefined(controlledBy(button('Options'))).contains(button('Pinned'));

describe('section: OptionsRow', () => {
  beforeEach(() => setLayout('desktop'));

  describe('its fold', () => {
    it.each(
      [
        { foldAt: 'mobile', layout: 'mobile', isFolded: true },
        { foldAt: 'mobile', layout: 'tablet', isFolded: false },
        { foldAt: 'tabletSmallAndBelow', layout: 'tablet', isFolded: true },
        { foldAt: 'tabletSmallAndBelow', layout: 'desktop', isFolded: false },
      ] as const,
    )(
      'should read folded $isFolded at $layout when it folds at $foldAt',
      ({ foldAt, layout, isFolded }) => {
        setLayout(layout);
        const row = renderRow({ foldAt });

        expect(row.classList.contains('is-folded')).toBe(isFolded);
        expect(button('Options').classList.contains('is-folded'))
          .toBe(isFolded);
        expect(isPinnedInPanel()).toBe(!isFolded);
      },
    );

    it('should follow its own width once drawn', async () => {
      const row = renderRow();

      setLayout('tablet');
      await waitFor(() => expect(row).toHaveClass('is-folded'));
      expect(isPinnedInPanel()).toBe(false);

      setLayout('desktop');
      await waitFor(() => expect(row).not.toHaveClass('is-folded'));
      expect(isPinnedInPanel()).toBe(true);
    });
  });

  describe('on its own, with no band around it', () => {
    it('should lead with the stats as they are handed', () => {
      const row = renderRow({ pinned: undefined });

      expect(row).toHaveTextContent(/^Share Department Sort Eye$/);
      expect(button('Share').parentElement?.parentElement).toBe(row);
    });

    it('should keep the box of the stats, which holds the layout, without any', () => {
      setLayout('tablet');
      const row = renderRow({ stats: undefined });

      expect(row.firstElementChild).toHaveClass('row-stats');
      expect(row.firstElementChild?.childElementCount).toBe(0);
    });
  });
});
