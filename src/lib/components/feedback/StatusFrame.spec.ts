import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { paragraphSnippet } from '$test/beds/text/paragraphSnippet.ts';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { LOADING_STATUS } from './LOADING_STATUS.ts';
import type { SectionStatus } from './SectionStatus.ts';
import StatusFrame from './StatusFrame.svelte';

const empty = paragraphSnippet('Nothing here.');

const items = createRawSnippet((names: () => ReadonlyArray<string>) => ({
  render: () => `<p>${names().join(', ')}</p>`,
}));

type FrameOptions = {
  describedBy?: string;
  hasSpinner?: boolean;
  hasMargin?: boolean;
  fallback?: HTMLElement;
};

function renderFrame(
  status: SectionStatus<ReadonlyArray<string>>,
  options: FrameOptions = {},
) {
  const { container, rerender } = render(StatusFrame<ReadonlyArray<string>>, {
    props: { status, empty, children: items, ...options },
  });
  const frame = assertDefined(
    container.querySelector<HTMLElement>('.trakt-status-frame'),
  );

  return { frame, rerender };
}

describe('component: StatusFrame', () => {
  it('should spin, and read busy, while it loads', () => {
    const { frame } = renderFrame({ kind: 'loading' });

    expect(frame).toHaveAttribute('aria-busy', 'true');
    expect(pendingSpinnerOf(frame)).not.toBeNull();
    expect(frame).toHaveTextContent(/^$/);
  });

  it('should read busy with no spinner while it loads, the spinner left to its caller', () => {
    const { frame } = renderFrame({ kind: 'loading' }, { hasSpinner: false });

    expect(frame).toHaveAttribute('aria-busy', 'true');
    expect(pendingSpinnerOf(frame)).toBeNull();
  });

  it('should announce a retry that fails again with an alert of its own', async () => {
    const { rerender } = renderFrame(FAILED_STATUS);
    const first = screen.getByRole('alert');

    await rerender({ status: LOADING_STATUS });
    expect(screen.queryByRole('alert')).toBeNull();
    await rerender({ status: FAILED_STATUS });

    expect(screen.getByRole('alert')).not.toBe(first);
  });

  it('should render its empty content when the status holds nothing', () => {
    const { frame } = renderFrame({ kind: 'empty' });

    expect(frame).toHaveAttribute('aria-busy', 'false');
    expect(frame).toHaveTextContent(/^Nothing here\.$/);
  });

  it('should render its content from the data once ready', () => {
    const { frame } = renderFrame({ kind: 'ready', data: ['Silo', 'Devs'] });

    expect(frame).toHaveAttribute('aria-busy', 'false');
    expect(frame).toHaveTextContent(/^Silo, Devs$/);
    expect(pendingSpinnerOf(frame)).toBeNull();
  });

  it.each<
    { status: SectionStatus<ReadonlyArray<string>>; isApart: boolean }
  >([
    { status: LOADING_STATUS, isApart: true },
    { status: FAILED_STATUS, isApart: true },
    { status: EMPTY_STATUS, isApart: true },
    { status: READY_STATUS, isApart: false },
  ])(
    'should take the margin its caller asks for while $status.kind: $isApart',
    ({ status, isApart }) => {
      const { frame } = renderFrame(status, { hasMargin: true });

      expect(frame.classList.contains('has-margin')).toBe(isApart);
    },
  );

  it('should take no margin when its caller asks for none', () => {
    const { frame } = renderFrame(EMPTY_STATUS);

    expect(frame).not.toHaveClass('has-margin');
  });

  it('should offer a retry, described by what it is handed', () => {
    const heading = mountElement('h3');
    heading.id = 'replied-heading';
    heading.textContent = 'Shout by User 1';
    const retry = vi.fn();
    renderFrame({ kind: 'error', retry }, { describedBy: heading.id });

    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button).toHaveAccessibleDescription('Shout by User 1');
  });

  const pressRetryAndReload = async (options: FrameOptions = {}) => {
    const retry = vi.fn();
    const { frame, rerender } = renderFrame({ kind: 'error', retry }, options);

    screen.getByRole('button', { name: 'Retry' }).focus();
    await userEvent.keyboard('{Enter}');
    await rerender({ status: { kind: 'loading' } });

    expect(retry).toHaveBeenCalledOnce();
    return frame;
  };

  it('should hold the focus in the frame while a pressed retry reloads it', async () => {
    const frame = await pressRetryAndReload();

    expect(frame).toHaveFocus();
  });

  it('should hand the focus a pressed retry drops to the fallback it is given', async () => {
    const field = mountElement('input');

    await pressRetryAndReload({ fallback: field });

    expect(field).toHaveFocus();
  });
});
