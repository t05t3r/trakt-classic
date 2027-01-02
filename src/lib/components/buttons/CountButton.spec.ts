import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { spokenParts } from '$test/beds/buttons/spokenParts.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { describe, expect, it } from 'vitest';
import type { CountButtonProps } from './_internal/CountButtonProps.ts';
import CountButton from './CountButton.svelte';

const WATCHERS = {
  glyph: glyphSnippet,
  unit: 'watchers',
  label: 'Watchers',
} as const;

const COMMENTS = {
  glyph: glyphSnippet,
  unit: 'comments',
  label: 'Comments',
  href: '/shows/silo/seasons/1/episodes/1/comments',
} as const;

const renderButton = (props: CountButtonProps) => {
  const { container } = renderComponent(CountButton, { props });

  return assertDefined(
    container.querySelector<HTMLElement>('.trakt-count-button'),
  );
};

const figureOf = (button: HTMLElement) =>
  button.querySelector('.count-button-figure');

const UNKNOWN_COUNTS = [
  { state: 'while it loads', count: undefined },
  { state: 'once it failed', count: null },
];

describe('component: CountButton', () => {
  it('should draw its glyph first, hidden from assistive technology, then its figure', () => {
    const button = renderButton({ ...WATCHERS, count: 148_895 });

    const glyph = button.firstElementChild;

    expect(glyph?.querySelector('svg')).toHaveClass('glyph');
    expect(glyph).toHaveAttribute('aria-hidden', 'true');
    expect(glyph?.nextElementSibling).toBe(figureOf(button));
  });

  it.each([
    { count: 148_895, figure: '148.9K' },
    { count: 228, figure: '228' },
    { count: 0, figure: '0' },
  ])('should show $count short, as $figure', ({ count, figure }) => {
    const button = renderButton({ ...WATCHERS, count });

    expect(figureOf(button)).toHaveTextContent(new RegExp(`^${figure}$`));
    expect(figureOf(button)).not.toHaveAttribute('aria-hidden');
  });

  describe.each([
    { form: 'plain', props: WATCHERS },
    { form: 'linked', props: { ...WATCHERS, href: COMMENTS.href } },
  ])('as a $form count', ({ props }) => {
    it('should show no figure while it loads', () => {
      expect(figureOf(renderButton({ ...props, count: undefined }))).toBeNull();
    });

    it('should show a dash hidden from screen readers once it failed', () => {
      const figure = figureOf(renderButton({ ...props, count: null }));

      expect(figure).toHaveTextContent(/^–$/);
      expect(figure).toHaveAttribute('aria-hidden', 'true');
    });

    it.each([
      { count: 148_895, tooltip: '148,895 watchers' },
      { count: 1, tooltip: '1 watcher' },
      { count: 0, tooltip: '0 watchers' },
      { count: undefined, tooltip: 'Watchers' },
      { count: null, tooltip: 'Watchers' },
    ])(
      'should give the full number as the tooltip $tooltip for $count',
      async ({ count, tooltip }) => {
        stubClientRects();

        expect(await hoverTooltipLines(renderButton({ ...props, count })))
          .toEqual([tooltip]);
      },
    );
  });

  describe('without an address', () => {
    it.each([
      { count: 148_895, text: '148.9K watchers' },
      { count: 1, text: '1 watcher' },
    ])('should read its unit after its figure, $text', ({ count, text }) => {
      const button = renderButton({ ...WATCHERS, count });

      expect(button.textContent?.trim()).toBe(text);
      expect(button).not.toHaveAttribute('aria-label');
    });

    it.each(UNKNOWN_COUNTS)(
      'should read its label alone $state',
      ({ count }) => {
        const button = renderButton({ ...WATCHERS, count });

        expect(spokenParts(button)).toEqual(['Watchers']);
      },
    );

    it('should be no link and no button, and add no tab stop', async () => {
      const button = renderButton({ ...WATCHERS, count: 228 });

      await userEvent.tab();

      expect(document.body).toHaveFocus();
      expect(button).not.toHaveAttribute('role');
      expect(screen.queryByRole('link')).toBeNull();
      expect(screen.queryByRole('button')).toBeNull();
    });
  });

  describe('with an address', () => {
    it.each([
      { count: 1234, name: '1.2K comments' },
      { count: 1, name: '1 comment' },
      { count: 0, name: '0 comments' },
      { count: undefined, name: 'Comments' },
      { count: null, name: 'Comments' },
    ])(
      'should lead there under the name $name for $count',
      ({ count, name }) => {
        render(CountButton, { props: { ...COMMENTS, count } });

        const link = screen.getByRole('link');

        expect(link).toHaveAccessibleName(name);
        expect(link).toHaveAttribute('href', COMMENTS.href);
      },
    );
  });
});
