import { expireSession } from '#lib/features/auth/sessionExpired.ts';
import type { WriteQueue } from '#lib/features/media-actions/_internal/createWriteQueue.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import WriteQueueHost from '#test/beds/media-actions/WriteQueueHost.svelte';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import WriteQueueProvider from './WriteQueueProvider.svelte';

const content = createRawSnippet(() => ({
  render: () => '<span>queued content</span>',
}));

function renderWriteQueue() {
  const output = vi.fn<(queue: WriteQueue) => void>();
  const { unmount } = render(WriteQueueHost, { props: { output } });
  const queue = assertDefined(
    output.mock.calls.at(0)?.at(0),
    'WriteQueueHost provided no Write Queue.',
  );

  return { queue, unmount };
}

describe('component: WriteQueueProvider', () => {
  it('should render its children', () => {
    render(WriteQueueProvider, { props: { children: content } });

    expect(screen.getByText('queued content')).toBeVisible();
  });

  it('should reject writes as session-expired once the Session expires', async () => {
    const { queue } = renderWriteQueue();

    expireSession();

    await expect(queue.enqueue(() => Promise.resolve())).rejects.toMatchObject({
      class: 'session-expired',
    });
  });

  it('should reject writes as session-expired when the Session expired before it mounted', async () => {
    expireSession();

    const { queue } = renderWriteQueue();

    await expect(queue.enqueue(() => Promise.resolve())).rejects.toMatchObject({
      class: 'session-expired',
    });
  });

  it('should hold a second write for the default gap', async () => {
    const { queue } = renderWriteQueue();
    vi.useFakeTimers();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const tasks: string[] = [];
    const write = (name: string) =>
      queue.enqueue(() => {
        tasks.push(name);
        return Promise.resolve();
      });

    const writes = Promise.all([write('first'), write('second')]);
    await vi.advanceTimersByTimeAsync(999);

    expect(tasks).toEqual(['first']);

    await vi.advanceTimersByTimeAsync(1);
    await writes;

    expect(tasks).toEqual(['first', 'second']);
  });

  it('should stop reacting to an expired Session once destroyed', async () => {
    const { queue, unmount } = renderWriteQueue();

    unmount();
    expireSession();

    await expect(queue.enqueue(() => Promise.resolve())).resolves.toBeUndefined();
  });
});
