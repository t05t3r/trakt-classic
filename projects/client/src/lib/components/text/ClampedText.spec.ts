import { stubOverflow } from '$test/beds/layout/stubOverflow.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { controlResize } from '$test/beds/resize/controlResize.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet, tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import ClampedText from './ClampedText.svelte';

const TEXT = 'Short text';

const children = createRawSnippet(() => ({
  render: () => `<span>${TEXT}</span>`,
}));

function textBox() {
  return screen.getByText(TEXT).closest<HTMLElement>('.clamped-content');
}

function shade() {
  return textBox()?.querySelector('.clamped-shade') ?? null;
}

function readMore() {
  return screen.queryByRole('button', { name: 'Read more' });
}

function readLess() {
  return screen.queryByRole('button', { name: 'Read less' });
}

describe('ClampedText', () => {
  it('should render text', () => {
    render(ClampedText, { props: { children } });

    expect(screen.getByText(TEXT)).toBeInTheDocument();
  });

  it('should clamp the text', () => {
    render(ClampedText, { props: { children } });

    expect(textBox()).toHaveClass('is-clamped');
  });

  it('should not offer Read more when the text fits', () => {
    render(ClampedText, { props: { children } });

    expect(readMore()).not.toBeInTheDocument();
  });

  it('should offer a collapsed Read more when the text overflows', () => {
    stubOverflow();
    render(ClampedText, { props: { children } });

    expect(readMore()).toHaveAttribute('aria-expanded', 'false');
  });

  it('should offer Read more and shade the text once a later resize makes it overflow', async () => {
    const { resize } = controlResize();
    render(ClampedText, { props: { children } });
    const box = textBox() ?? document.body;

    expect(readMore()).not.toBeInTheDocument();

    stubOverflow();
    resize(box);
    await tick();

    expect(readMore()).toBeInTheDocument();
    expect(shade()).toBeInTheDocument();
  });

  it('should shade the text only while it is truncated', async () => {
    stubScrollIntoView();
    stubOverflow();
    render(ClampedText, { props: { children } });

    expect(shade()).toBeInTheDocument();

    await userEvent.click(readMore() ?? document.body);

    expect(shade()).not.toBeInTheDocument();

    await userEvent.click(readLess() ?? document.body);

    expect(shade()).toBeInTheDocument();
    expect(textBox()).toHaveClass('is-clamped');
    expect(readMore()).toHaveAttribute('aria-expanded', 'false');
  });

  it('should remove the clamp and offer an expanded Read less once Read more is pressed', async () => {
    stubOverflow();
    render(ClampedText, { props: { children } });

    await userEvent.click(readMore() ?? document.body);

    expect(textBox()).not.toHaveClass('is-clamped');
    expect(readMore()).not.toBeInTheDocument();
    expect(readLess()).toHaveAttribute('aria-expanded', 'true');
  });

  it('should keep the focus on the button once Read more is pressed', async () => {
    stubOverflow();
    render(ClampedText, { props: { children } });

    await userEvent.click(readMore() ?? document.body);

    expect(readLess()).toHaveFocus();
  });

  it('should keep the button and its focus on Read less once the expanded text fits', async () => {
    stubScrollIntoView();
    const { resize } = controlResize();
    stubOverflow();
    render(ClampedText, { props: { children } });

    await userEvent.click(readMore() ?? document.body);
    stubOverflow({ clientHeight: 600 });
    resize(textBox() ?? document.body);
    await tick();
    await userEvent.click(readLess() ?? document.body);

    expect(readMore()).toHaveAttribute('aria-expanded', 'false');
    expect(readMore()).toHaveFocus();
  });

  it('should bring the text and its button back into view on Read less, not on Read more', async () => {
    const clampedAtScroll: Array<boolean | undefined> = [];
    const scroll = stubScrollIntoView(() =>
      clampedAtScroll.push(textBox()?.classList.contains('is-clamped'))
    );
    stubOverflow();
    render(ClampedText, { props: { children } });

    await userEvent.click(readMore() ?? document.body);
    await waitNegativeClaim();

    expect(scroll).not.toHaveBeenCalled();

    await userEvent.click(readLess() ?? document.body);

    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll.mock.contexts.at(0)).toBe(textBox()?.parentElement);
    expect(scroll).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'instant',
    });
    expect(clampedAtScroll).toEqual([true]);
  });

  describe('fit to its container', () => {
    it('should fit the height cap by default', () => {
      render(ClampedText, { props: { children } });

      expect(textBox()?.parentElement).toHaveAttribute('data-fit', 'height');
      expect(textBox()).not.toHaveClass('is-contained');
    });

    it('should contain the text in the space its container leaves, keeping the cap for phones', () => {
      render(ClampedText, { props: { children, fit: 'container' } });

      expect(textBox()?.parentElement).toHaveAttribute('data-fit', 'container');
      expect(textBox()).toHaveClass('is-contained');
      expect(textBox()).toHaveClass('is-clamped');
    });

    it('should drop the containment and the cap once Read more is pressed, and restore them on Read less', async () => {
      stubScrollIntoView();
      stubOverflow();
      render(ClampedText, { props: { children, fit: 'container' } });

      await userEvent.click(readMore() ?? document.body);

      expect(textBox()).not.toHaveClass('is-contained');
      expect(textBox()).not.toHaveClass('is-clamped');

      await userEvent.click(readLess() ?? document.body);

      expect(textBox()).toHaveClass('is-contained');
      expect(textBox()).toHaveClass('is-clamped');
      expect(shade()).toBeInTheDocument();
      expect(readMore()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should offer Read more and the shade once the text reflows inside its unchanged box', async () => {
      const { resize } = controlResize();
      render(ClampedText, { props: { children, fit: 'container' } });

      expect(readMore()).not.toBeInTheDocument();

      stubOverflow();
      textBox()?.querySelectorAll('*').forEach(resize);
      await tick();

      expect(readMore()).toBeInTheDocument();
      expect(shade()).toBeInTheDocument();
    });

    it('should offer Read more and the shade when its container leaves no space', () => {
      stubOverflow({ clientHeight: 0 });
      render(ClampedText, { props: { children, fit: 'container' } });

      expect(readMore()).toHaveAttribute('aria-expanded', 'false');
      expect(shade()).toBeInTheDocument();
    });
  });
});
