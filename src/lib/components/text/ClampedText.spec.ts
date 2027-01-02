import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { stubOverflow } from '$test/beds/layout/stubOverflow.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { controlResize } from '$test/beds/resize/controlResize.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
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

function holdResizeReports() {
  const observe = vi.spyOn(ResizeObserver.prototype, 'observe')
    .mockImplementation(NOOP_FN);
  onTestFinished(() => observe.mockRestore());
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

  it('should offer Read more as it mounts, before any resize is reported', async () => {
    holdResizeReports();
    stubOverflow();
    render(ClampedText, { props: { children } });
    await tick();

    expect(readMore()).toBeInTheDocument();
    expect(shade()).toBeInTheDocument();
  });

  it('should measure every text that mounts at once before it draws Read more for one', async () => {
    holdResizeReports();
    stubOverflow();
    const buttons = () => screen.queryAllByRole('button').length;
    const drawnAtRead: number[] = [];
    vi.spyOn(Element.prototype, 'scrollHeight', 'get')
      .mockImplementation(() => {
        drawnAtRead.push(buttons());
        return 600;
      });

    const texts = [1, 2, 3].map(() =>
      mount(ClampedText, { target: document.body, props: { children } })
    );
    onTestFinished(() => texts.forEach((text) => void unmount(text)));
    flushSync();
    await tick();

    expect(drawnAtRead).toEqual([0, 0, 0]);
    expect(buttons()).toBe(3);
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

  it.each(['height', 'container'] as const)(
    'should keep Read less and its focus once the open text fits its %s, then offer no button and no shade',
    async (fit) => {
      const { resize } = controlResize();
      stubScrollIntoView();
      stubOverflow();
      render(ClampedText, { props: { children, fit } });
      await userEvent.click(readMore() ?? document.body);
      stubOverflow({ clientHeight: 600 });
      resize(textBox() ?? document.body);
      await tick();

      expect(readLess()).toHaveFocus();

      await userEvent.click(readLess() ?? document.body);

      expect(textBox()).toHaveClass('is-clamped');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(shade()).not.toBeInTheDocument();
    },
  );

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

  describe.each(['height', 'container'] as const)(
    'scrolled below its cut, fit to its %s',
    (fit) => {
      const link = createRawSnippet(() => ({
        render: () => `<a href="/">${TEXT}</a>`,
      }));

      // As the browser does to show what a Tab or a search reaches below the cut.
      async function scrollText(scrollTop: number) {
        const box = textBox() ?? document.body;
        box.scrollTop = scrollTop;
        await fireEvent.scroll(box);
      }

      // Records each move of the page, and whether the text was still clamped then.
      function recordPageScrolls() {
        const scrolls: Array<{ by: unknown; isClamped?: boolean }> = [];
        const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(
          (by: unknown) => {
            scrolls.push({
              by,
              isClamped: textBox()?.classList.contains('is-clamped'),
            });
          },
        );
        onTestFinished(() => scrollBy.mockRestore());

        return scrolls;
      }

      const SCROLLED_AS_THE_BOX_WAS = [
        { by: { top: 220, behavior: 'instant' }, isClamped: false },
      ];

      it('should open the text from its start, the focus kept and where it was on the screen', async () => {
        const pageScrolls = recordPageScrolls();
        stubOverflow();
        render(ClampedText, { props: { children: link, fit } });
        screen.getByRole('link').focus();

        await scrollText(220);

        expect(textBox()).not.toHaveClass('is-clamped');
        expect(textBox()).not.toHaveClass('is-contained');
        expect(textBox()?.scrollTop).toBe(0);
        expect(shade()).not.toBeInTheDocument();
        expect(readLess()).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('link')).toHaveFocus();
        expect(pageScrolls).toEqual(SCROLLED_AS_THE_BOX_WAS);
      });

      it('should clamp the text it opened on Read less, and open it again', async () => {
        stubScrollIntoView();
        recordPageScrolls();
        stubOverflow();
        render(ClampedText, { props: { children: link, fit } });
        await scrollText(220);

        await userEvent.click(readLess() ?? document.body);

        expect(textBox()).toHaveClass('is-clamped');
        expect(shade()).toBeInTheDocument();
        expect(readMore()).toHaveFocus();

        await scrollText(220);

        expect(textBox()).not.toHaveClass('is-clamped');
      });

      it('should stay clamped when the focus lands above the cut', async () => {
        const scroll = stubScrollIntoView();
        const pageScrolls = recordPageScrolls();
        stubOverflow();
        render(ClampedText, { props: { children: link, fit } });

        screen.getByRole('link').focus();
        await scrollText(0);
        await waitNegativeClaim();

        expect(textBox()).toHaveClass('is-clamped');
        expect(shade()).toBeInTheDocument();
        expect(scroll).not.toHaveBeenCalled();
        expect(pageScrolls).toEqual([]);
      });

      it('should keep a search match where it was on the screen, and a focus outside the text', async () => {
        const scroll = stubScrollIntoView();
        const pageScrolls = recordPageScrolls();
        const elsewhere = mountElement('button');
        stubOverflow();
        render(ClampedText, { props: { children: link, fit } });
        elsewhere.focus();

        await scrollText(220);
        await waitNegativeClaim();

        expect(textBox()).not.toHaveClass('is-clamped');
        expect(textBox()?.scrollTop).toBe(0);
        expect(elsewhere).toHaveFocus();
        expect(pageScrolls).toEqual(SCROLLED_AS_THE_BOX_WAS);
        expect(scroll).not.toHaveBeenCalled();
      });
    },
  );

  describe('whole', () => {
    const whole = { children, fit: 'whole' } as const;
    const clamped = { children, fit: 'height' } as const;

    const expectUncut = () => {
      expect(textBox()).not.toHaveClass('is-clamped');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(shade()).not.toBeInTheDocument();
    };

    it('should neither clamp the text nor offer Read more', async () => {
      stubOverflow();
      render(ClampedText, { props: whole });
      await tick();

      expectUncut();
    });

    // SvelteKit restores the scroll two ticks after it updated the page, and `rerender` awaits the first.
    it('should offer Read more and the shade within two ticks of leaving it, before any resize is reported', async () => {
      holdResizeReports();
      stubOverflow();
      const { rerender } = render(ClampedText, { props: whole });
      await tick();
      const box = textBox();
      const before = readMore();

      await rerender(clamped);
      await tick();

      expect(before).toBeNull();
      expect(textBox()).toBe(box);
      expect(textBox()).toHaveClass('is-clamped');
      expect(readMore()).toBeInTheDocument();
      expect(shade()).toBeInTheDocument();
    });

    it('should drop Read more and the shade within two ticks of turning so, before any resize is reported', async () => {
      holdResizeReports();
      stubOverflow();
      const { rerender } = render(ClampedText, { props: clamped });
      await tick();
      const box = textBox();
      const before = readMore();

      await rerender(whole);
      await tick();

      expect(before).not.toBeNull();
      expect(textBox()).toBe(box);
      expectUncut();
    });

    it('should keep an opened text open with its Read less, as it turns so and back', async () => {
      stubOverflow();
      const { rerender } = render(ClampedText, { props: clamped });
      await userEvent.click(readMore() ?? document.body);

      const expectOpened = () => {
        expect(textBox()).not.toHaveClass('is-clamped');
        expect(readLess()).toHaveAttribute('aria-expanded', 'true');
        expect(shade()).not.toBeInTheDocument();
      };

      await rerender(whole);
      await tick();

      expectOpened();

      await rerender(clamped);
      await tick();

      expectOpened();
    });

    it('should offer no button and no shade after Read less on a text opened before it turned so', async () => {
      stubScrollIntoView();
      stubOverflow();
      const { rerender } = render(ClampedText, { props: clamped });
      await userEvent.click(readMore() ?? document.body);
      await rerender(whole);

      await userEvent.click(readLess() ?? document.body);

      expectUncut();
    });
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
