import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { safeLocalStorage } from '#lib/utils/storage/safeLocalStorage.ts';
import { stubAnimations } from '#test/beds/css/stubAnimations.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { paragraphSnippet } from '#test/beds/text/paragraphSnippet.ts';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import SidenavFrame from './SidenavFrame.svelte';

const children = paragraphSnippet('The grid');

const description = createRawSnippet(() => ({
  render: () => '<span>The most watched shows</span>',
}));

const bar = paragraphSnippet('The bar');

const renderFrame = () =>
  render(SidenavFrame, {
    props: { title: 'Shows', description, children, bar },
  });

const frameOf = (container: HTMLElement) =>
  container.querySelector('.trakt-sidenav-frame');

const columnOf = (container: HTMLElement) =>
  assertDefined(container.querySelector('.sidenav-column'));

const tabOf = () => screen.getByRole('button', { name: 'Toggle sidebar' });

const renderFrameFrom = (isStoredCollapsed: boolean) => {
  if (isStoredCollapsed) {
    safeLocalStorage.setItem('trakt-sidenav-collapsed', 'true');
  }

  return renderFrame();
};

describe('section: SidenavFrame', () => {
  it('should render the sidenav with its title', () => {
    renderFrame();

    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveAccessibleName('Shows');
  });

  it('should render the children, then the bar, after the sidenav', () => {
    renderFrame();

    const grid = screen.getByText('The grid');
    expect(follows(screen.getByRole('heading', { level: 1 }), grid)).toBe(true);
    expect(follows(grid, screen.getByText('The bar'))).toBe(true);
  });

  it('should start expanded when nothing is stored', () => {
    const { container } = renderFrame();

    expect(frameOf(container)).not.toHaveClass('is-collapsed');
    expect(tabOf()).toHaveAttribute('aria-expanded', 'true');
  });

  it('should start collapsed when a collapse is stored', () => {
    const { container } = renderFrameFrom(true);

    expect(frameOf(container)).toHaveClass('is-collapsed');
    expect(tabOf()).toHaveAttribute('aria-expanded', 'false');
  });

  it('should keep the tab inside the sidenav, not the frame, when collapsed', async () => {
    stubAnimations();
    const { container } = renderFrame();

    await userEvent.click(tabOf());

    expect(frameOf(container)).toHaveClass('is-collapsed');
    expect(container.querySelector('.sidenav-panel')).toContainElement(
      tabOf(),
    );
  });

  it('should restore a toggled collapse in a new mount, as after a reload', async () => {
    stubAnimations();
    const { unmount } = renderFrame();
    await userEvent.click(tabOf());
    unmount();

    const { container } = renderFrame();

    expect(frameOf(container)).toHaveClass('is-collapsed');
  });

  it('should not animate a first paint that starts collapsed', () => {
    const { container } = renderFrameFrom(true);

    expect(frameOf(container)).not.toHaveClass('is-animated');
  });

  // The stub's running animation stands for the slide the press's update starts.
  it.each([false, true])(
    'should animate while a press runs a slide, from a stored collapse %s',
    async (isStoredCollapsed) => {
      const setRunning = stubAnimations();
      const { container } = renderFrameFrom(isStoredCollapsed);
      setRunning(columnOf(container), true);

      await userEvent.click(tabOf());

      expect(frameOf(container)).toHaveClass('is-animated');
      expect(frameOf(container)?.classList.contains('is-collapsed')).toBe(
        !isStoredCollapsed,
      );
    },
  );

  it.each([false, true])(
    'should not animate a press that runs no slide, as under reduced motion, from a stored collapse %s',
    async (isStoredCollapsed) => {
      stubAnimations();
      const { container } = renderFrameFrom(isStoredCollapsed);

      await userEvent.click(tabOf());

      expect(frameOf(container)).not.toHaveClass('is-animated');
      expect(frameOf(container)?.classList.contains('is-collapsed')).toBe(
        !isStoredCollapsed,
      );
    },
  );

  describe.each([
    ['ends', fireEvent.transitionEnd],
    ['is cancelled', fireEvent.transitionCancel],
  ])('when a column transition %s', (_, fire) => {
    const slide = async () => {
      const setRunning = stubAnimations();
      const { container } = renderFrame();
      setRunning(columnOf(container), true);
      await userEvent.click(tabOf());

      return { container, setRunning };
    };

    it('should stop animating once the column runs no slide, as after its end or a resize', async () => {
      const { container, setRunning } = await slide();

      setRunning(columnOf(container), false);
      await fire(columnOf(container));

      expect(frameOf(container)).not.toHaveClass('is-animated');
    });

    it('should keep animating while a second press runs the reversed slide', async () => {
      const { container } = await slide();

      await userEvent.click(tabOf());
      await fire(columnOf(container));

      expect(frameOf(container)).toHaveClass('is-animated');
    });

    it('should keep animating when it bubbles from inside the sidenav', async () => {
      const { container, setRunning } = await slide();

      setRunning(columnOf(container), false);
      await fire(screen.getByRole('heading', { level: 1 }));

      expect(frameOf(container)).toHaveClass('is-animated');
    });
  });
});
