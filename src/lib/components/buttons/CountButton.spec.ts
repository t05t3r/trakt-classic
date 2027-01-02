import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { describeToggle } from '#test/beds/buttons/describeToggle.ts';
import { glyphSnippet } from '#test/beds/buttons/glyphSnippet.ts';
import { spokenParts } from '#test/beds/buttons/spokenParts.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { hoverOwnText } from '#test/beds/tooltip/hoverOwnText.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { describe, expect, it, vi } from 'vitest';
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

  return assertDefined(container.querySelector<HTMLElement>('.trakt-count-button'));
};

const figureOf = (button: HTMLElement) => button.querySelector('.count-button-figure');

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
      { count: 1001, tooltip: '1,001 watchers' },
    ])(
      'should be described by the full number it shortens, $tooltip',
      async ({ count, tooltip }) => {
        stubClientRects();

        expect(await hoverTooltipLines(renderButton({ ...props, count }))).toEqual([tooltip]);
      },
    );

    it.each([
      { count: 999, tooltip: '999 watchers' },
      { count: 1, tooltip: '1 watcher' },
      { count: 0, tooltip: '0 watchers' },
      { count: undefined, tooltip: 'Watchers' },
      { count: null, tooltip: 'Watchers' },
    ])(
      'should show $tooltip as the tooltip for $count, not read again as its description',
      async ({ count, tooltip }) => {
        stubClientRects();
        const button = renderButton({ ...props, count });

        expect(await hoverOwnText(button)).toBe(tooltip);
        expect(button).not.toHaveAccessibleDescription();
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

    it.each(UNKNOWN_COUNTS)('should read its label alone $state', ({ count }) => {
      const button = renderButton({ ...WATCHERS, count });

      expect(spokenParts(button)).toEqual(['Watchers']);
    });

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
    ])('should lead there under the name $name for $count', ({ count, name }) => {
      render(CountButton, { props: { ...COMMENTS, count } });

      const link = screen.getByRole('link');

      expect(link).toHaveAccessibleName(name);
      expect(link).toHaveAttribute('href', COMMENTS.href);
    });
  });

  describe('with a toggle', () => {
    const LIKES = { glyph: glyphSnippet, unit: 'likes', label: 'Likes', count: 4161 } as const;

    const TOGGLE = { hint: 'Like list', onToggle: vi.fn() };

    describeToggle({
      name: 'its state',
      toggleName: '4.2K Likes',
      glyphClass: 'glyph',
      renderToggle: (state) => renderButton({ ...LIKES, toggle: { ...TOGGLE, ...state } }),
    });

    it.each([
      { count: 4161, name: '4.2K Likes' },
      { count: 1, name: '1 Like' },
      { count: undefined, name: 'Likes' },
      { count: null, name: 'Likes' },
    ])('should be a button named $name for $count', ({ count, name }) => {
      const button = renderButton({ ...LIKES, count, toggle: TOGGLE });

      expect(screen.getByRole('button', { name })).toBe(button);
      expect(button).toHaveAttribute('type', 'button');
    });

    it.each([
      { count: 4161, lines: ['Like list', '4,161 Likes'] },
      { count: 801, lines: ['Like list', '801 Likes'] },
      { count: undefined, lines: ['Like list'] },
      { count: null, lines: ['Like list'] },
    ])(
      'should say in its tooltip what a press does, over the full number, for $count',
      async ({ count, lines }) => {
        stubClientRects();
        const button = renderButton({ ...LIKES, count, toggle: TOGGLE });

        expect(await hoverTooltipLines(button)).toEqual(lines);
      },
    );
  });

  describe.each([
    { form: 'plain', word: 'watchers', props: WATCHERS },
    { form: 'linked', word: 'comments', props: COMMENTS },
    {
      form: 'toggle',
      word: 'watchers',
      props: { ...WATCHERS, toggle: { hint: 'Like list', onToggle: vi.fn() } },
    },
  ])('the word of a $form count', ({ word, props }) => {
    it('should stand after the figure, and be shown only when asked', () => {
      const button = renderButton({ ...props, count: 2 });
      const withWord = renderButton({ ...props, count: 2, hasWord: true });

      expect(spokenParts(button)).toEqual(['2', word]);
      expect(button).not.toHaveClass('has-word');
      expect(spokenParts(withWord)).toEqual(['2', word]);
      expect(withWord).toHaveClass('has-word');
    });

    it.each(UNKNOWN_COUNTS)('should give way to the hidden label $state', ({ count }) => {
      const button = renderButton({ ...props, count, hasWord: true });

      expect(button.querySelector('.count-button-word')).toBeNull();
      expect(button.querySelector('.count-button-label')).toHaveTextContent(
        new RegExp(`^${props.label}$`),
      );
      expect(spokenParts(button)).toEqual([props.label]);
    });
  });
});
