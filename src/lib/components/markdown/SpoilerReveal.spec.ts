import { render, screen } from '@testing-library/svelte';
import { mountElement } from '#test/beds/dom/mountElement.ts';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import SpoilerReveal from './SpoilerReveal.svelte';

const TEXT = 'The twist';

const children = createRawSnippet(() => ({
  render: () => `<span>${TEXT}</span>`,
}));

const DISPLAYS = [
  { display: 'block', tag: 'DIV', name: 'Reveal Spoilers' },
  { display: 'inline', tag: 'SPAN', name: 'Show spoiler' },
] as const;

function content() {
  return screen.getByText(TEXT).parentElement;
}

function showSpoiler() {
  return screen.queryByRole('button', { name: 'Show spoiler' });
}

function revealSpoilers() {
  return screen.queryByRole('button', { name: 'Reveal Spoilers' });
}

describe('SpoilerReveal', () => {
  it.each(DISPLAYS)(
    'should hold $display content in a $tag',
    ({ display, tag }) => {
      render(SpoilerReveal, { props: { children, display } });

      expect(content()?.tagName).toBe(tag);
      expect(content()?.parentElement?.tagName).toBe(tag);
    },
  );

  it.each(DISPLAYS)(
    'should tell its style that it holds $display content',
    ({ display }) => {
      render(SpoilerReveal, { props: { children, display } });

      expect(content()?.parentElement).toHaveAttribute('data-display', display);
    },
  );

  it('should box the spoiler only while it is concealed', async () => {
    render(SpoilerReveal, { props: { children, display: 'inline' } });
    const wrapper = content()?.parentElement;

    expect(wrapper).toHaveClass('is-concealed');

    await userEvent.click(showSpoiler() ?? document.body);

    expect(wrapper).not.toHaveClass('is-concealed');
  });

  it('should show the content revealed from the start, leaving the focus where it was', () => {
    const elsewhere = mountElement('button');
    elsewhere.focus();

    render(SpoilerReveal, {
      props: { children, display: 'block', revealed: true },
    });

    expect(content()).not.toHaveAttribute('inert');
    expect(content()).not.toHaveClass('is-blurred');
    expect(revealSpoilers()).not.toBeInTheDocument();
    expect(elsewhere).toHaveFocus();
  });

  it('should reveal the content once revealed turns true, leaving the focus where it was', async () => {
    const elsewhere = mountElement('button');
    const { rerender } = render(SpoilerReveal, {
      props: { children, display: 'block' },
    });
    elsewhere.focus();

    await rerender({ children, display: 'block', revealed: true });

    expect(content()).not.toHaveClass('is-blurred');
    expect(revealSpoilers()).not.toBeInTheDocument();
    expect(elsewhere).toHaveFocus();
  });

  it('should stay revealed once revealed turns back to false', async () => {
    const { rerender } = render(SpoilerReveal, {
      props: { children, display: 'block', revealed: true },
    });

    await rerender({ children, display: 'block', revealed: false });

    expect(content()).not.toHaveAttribute('inert');
    expect(content()).not.toHaveClass('is-blurred');
    expect(revealSpoilers()).not.toBeInTheDocument();
  });

  describe.each(DISPLAYS)('for $display content', ({ display, name }) => {
    const reveal = () => screen.queryByRole('button', { name });

    it(`should offer one button, ${name}, over blurred inert content`, () => {
      render(SpoilerReveal, { props: { children, display } });

      expect(screen.getAllByRole('button')).toEqual([reveal()]);
      expect(content()).toHaveClass('is-blurred');
      expect(content()).toHaveAttribute('inert');
    });

    it('should tell its button is collapsed', () => {
      render(SpoilerReveal, { props: { children, display } });

      expect(reveal()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should print no space beside the content, hidden or shown', async () => {
      render(SpoilerReveal, { props: { children, display } });
      const root = content()?.parentElement;
      const hiddenText = root?.textContent;
      const buttonText = reveal()?.textContent;

      await userEvent.click(reveal() ?? document.body);

      expect(hiddenText).toBe(`${TEXT}${buttonText}`);
      expect(root?.textContent).toBe(TEXT);
    });

    it('should show the content, focus it and say so once pressed', async () => {
      const onreveal = vi.fn();
      render(SpoilerReveal, { props: { children, display, onreveal } });

      await userEvent.click(reveal() ?? document.body);

      expect(content()).not.toHaveClass('is-blurred');
      expect(content()).not.toHaveAttribute('inert');
      expect(reveal()).not.toBeInTheDocument();
      expect(content()).toHaveFocus();
      expect(onreveal).toHaveBeenCalledOnce();
    });

    it('should hand the focus its button holds to the content once revealed turns true, and say nothing', async () => {
      const onreveal = vi.fn();
      const { rerender } = render(SpoilerReveal, {
        props: { children, display, onreveal },
      });
      reveal()?.focus();

      await rerender({ children, display, onreveal, revealed: true });

      expect(reveal()).not.toBeInTheDocument();
      expect(content()).toHaveFocus();
      expect(onreveal).not.toHaveBeenCalled();
    });

    it('should leave the focus inside the content it showed once revealed turns true', async () => {
      const link = createRawSnippet(() => ({
        render: () => `<a href="/">${TEXT}</a>`,
      }));
      const { rerender } = render(SpoilerReveal, {
        props: { children: link, display },
      });
      await userEvent.click(reveal() ?? document.body);
      screen.getByRole('link').focus();

      await rerender({ children: link, display, revealed: true });

      expect(screen.getByRole('link')).toHaveFocus();
    });
  });
});
