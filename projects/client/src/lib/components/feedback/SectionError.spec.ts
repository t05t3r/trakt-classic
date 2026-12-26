import { mountElement } from '$test/beds/dom/mountElement.ts';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { RATE_LIMITED_STATUS } from '$test/beds/status/RATE_LIMITED_STATUS.ts';
import { describe, expect, it, vi } from 'vitest';
import SectionError from './SectionError.svelte';
import type { FailedStatus } from './SectionStatus.ts';

function renderError(
  status: FailedStatus = { kind: 'error', retry: vi.fn() },
) {
  const fallback = mountElement('section');
  const title = mountElement('h2');
  title.id = 'pane-title';
  title.textContent = 'Recent';
  const rendered = render(SectionError, {
    props: { status, fallback, describedBy: title.id },
  });

  return { ...rendered, fallback };
}

describe('component: SectionError', () => {
  it('should say the section failed and offer a retry in the empty box', () => {
    const { container } = renderError();

    expect(container.querySelector('.trakt-empty-state')?.textContent)
      .toBe("Couldn't load this section. Retry");
  });

  it('should name the rate limit and still offer a retry when Trakt rate-limited the section', () => {
    const { container } = renderError(RATE_LIMITED_STATUS);

    expect(container.querySelector('.trakt-empty-state')?.textContent)
      .toBe(
        "Trakt is rate limiting you. Couldn't load this section. Try again in a few minutes. Retry",
      );
  });

  it('should describe the retry by the element it is given', () => {
    renderError();

    expect(screen.getByRole('button', { name: 'Retry' }))
      .toHaveAccessibleDescription('Recent');
  });

  it.each([
    { name: 'the retry', isRateLimited: undefined },
    { name: 'the retry under the rate limit', isRateLimited: true },
  ])('should call retry when $name is pressed', async ({ isRateLimited }) => {
    const retry = vi.fn();
    renderError({ kind: 'error', retry, isRateLimited });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledOnce();
  });

  it('should hold the focus on its fallback when a pressed retry leaves', async () => {
    const { fallback, unmount } = renderError();

    screen.getByRole('button', { name: 'Retry' }).focus();
    await userEvent.keyboard('{Enter}');
    unmount();

    expect(fallback).toHaveFocus();
  });

  it('should hold the focus on its fallback when a click in Safari left it on the body', () => {
    const { fallback, unmount } = renderError();

    screen.getByRole('button', { name: 'Retry' }).click();
    expect(document.body).toHaveFocus();
    unmount();

    expect(fallback).toHaveFocus();
  });

  it('should leave the focus alone when the retry leaves unpressed', () => {
    const { fallback, unmount } = renderError();

    unmount();

    expect(document.body).toHaveFocus();
    expect(fallback).not.toHaveAttribute('tabindex');
  });
});
