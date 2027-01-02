import { mountElement } from '#test/beds/dom/mountElement.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { stubScrollIntoView } from '#test/beds/scroll/stubScrollIntoView.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { type ComponentProps, tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoadMore from './LoadMore.svelte';

type LoadMoreProps = ComponentProps<typeof LoadMore>;

// Both controls shown unless overridden; `update` rerenders with these props changed.
function renderLoadMore(overrides: Partial<LoadMoreProps> = {}) {
  const onless = vi.fn();
  const onmore = vi.fn();
  const props = {
    showLess: true,
    showMore: true,
    onless,
    onmore,
    ...overrides,
  };
  const { container, rerender } = render(LoadMore, { props });
  const update = (changed: Partial<LoadMoreProps>) =>
    rerender({ ...props, ...changed });

  return { container, onless, onmore, update };
}

describe('component: LoadMore', () => {
  // "less" scrolls its controls into view, which jsdom cannot do.
  beforeEach(() => {
    stubScrollIntoView();
  });

  it('should call onless and onmore from their controls', async () => {
    const { onless, onmore } = renderLoadMore();

    await userEvent.click(screen.getByRole('button', { name: 'less' }));
    await userEvent.click(screen.getByRole('button', { name: 'more' }));

    expect(onless).toHaveBeenCalledOnce();
    expect(onmore).toHaveBeenCalledOnce();
  });

  it('should scroll its controls into view once less has landed', async () => {
    const scrollIntoView = stubScrollIntoView();
    const landed = Promise.withResolvers<void>();
    renderLoadMore({ onless: () => landed.promise });

    await userEvent.click(screen.getByRole('button', { name: 'less' }));
    await waitNegativeClaim();
    expect(scrollIntoView).not.toHaveBeenCalled();
    landed.resolve();

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledOnce());
  });

  it('should hide less at its limit', () => {
    renderLoadMore({ showLess: false });

    expect(screen.queryByRole('button', { name: 'less' })).not
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'more' })).toBeInTheDocument();
  });

  it('should hide more at its limit', () => {
    renderLoadMore({ showMore: false });

    expect(screen.queryByRole('button', { name: 'more' })).not
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'less' })).toBeInTheDocument();
  });

  it('should render nothing when neither control applies', () => {
    const { container } = renderLoadMore({
      showLess: false,
      showMore: false,
    });

    expect(container.querySelector('.trakt-load-more')).toBeNull();
  });

  it('should carry the dark variant', () => {
    const { container } = renderLoadMore({ variant: 'dark' });

    expect(container.querySelector('.trakt-load-more')).toHaveAttribute(
      'data-variant',
      'dark',
    );
  });

  // Where the buttons stand is CSS keyed on this mark.
  it('should mark buttons that stand in the flow', () => {
    const { container } = renderLoadMore({ placement: 'flow' });

    expect(container.querySelector('.trakt-load-more')).toHaveAttribute(
      'data-placement',
      'flow',
    );
  });

  it.each([
    { focused: 'more', remaining: 'less', limit: { showMore: false } },
    { focused: 'less', remaining: 'more', limit: { showLess: false } },
  ])(
    'should hand the focus from $focused to $remaining as $focused reaches its limit',
    async ({ focused, remaining, limit }) => {
      const { update } = renderLoadMore();
      screen.getByRole('button', { name: focused }).focus();

      await update(limit);
      await tick();

      expect(screen.getByRole('button', { name: remaining })).toHaveFocus();
    },
  );

  // jsdom does not scroll, so the spy shows the option that keeps the page still.
  it('should hand the focus on without scrolling to the remaining control', async () => {
    const { update } = renderLoadMore();
    const less = screen.getByRole('button', { name: 'less' });
    const focus = vi.spyOn(less, 'focus');
    screen.getByRole('button', { name: 'more' }).focus();

    await update({ showMore: false });
    await tick();

    expect(less).toHaveFocus();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('should bring its controls into view at once after less', async () => {
    const scroll = stubScrollIntoView();
    renderLoadMore();
    const navigator = screen.getByRole('button', { name: 'less' })
      .parentElement;

    await userEvent.click(screen.getByRole('button', { name: 'less' }));

    expect(scroll.mock.contexts).toEqual([navigator]);
    expect(scroll).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'instant',
    });
  });

  it('should leave the scroll where it is after more', async () => {
    const scroll = stubScrollIntoView();
    renderLoadMore();

    await userEvent.click(screen.getByRole('button', { name: 'more' }));
    await waitNegativeClaim();

    expect(scroll).not.toHaveBeenCalled();
  });

  it('should leave the focus where it is when a control it is not on leaves', async () => {
    const { update } = renderLoadMore();
    screen.getByRole('button', { name: 'less' }).focus();

    await update({ showMore: false });
    await tick();

    expect(screen.getByRole('button', { name: 'less' })).toHaveFocus();
  });

  it('should leave focus moved elsewhere in the same tick as its control leaves', async () => {
    const { update } = renderLoadMore();
    const elsewhere = mountElement('button');
    screen.getByRole('button', { name: 'more' }).focus();

    elsewhere.focus();
    await update({ showMore: false });

    expect(elsewhere).toHaveFocus();
  });

  it('should give the focus back to a control that stays when an update drops it', async () => {
    const { update } = renderLoadMore();
    const more = screen.getByRole('button', { name: 'more' });
    more.focus();

    more.blur();
    await update({ showLess: false });

    expect(more).toHaveFocus();
  });

  // jsdom, as Firefox does, fires no focusout as the navigator leaves.
  it('should leave the focus on the page when the navigator comes back after leaving with it', async () => {
    const { update } = renderLoadMore();
    screen.getByRole('button', { name: 'more' }).focus();

    await update({ showLess: false, showMore: false });
    await tick();
    await userEvent.click(document.body);
    expect(document.body).toHaveFocus();

    await update({ showLess: true, showMore: true });
    await tick();

    expect(document.body).toHaveFocus();
  });
});
