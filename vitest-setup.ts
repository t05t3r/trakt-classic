//https://github.com/testing-library/jest-dom?tab=readme-ov-file#with-vitest
import '@testing-library/jest-dom/vitest';
import '#test/mocks/animate.mock.ts';
import '#test/mocks/env.mock.ts';
import '#test/mocks/IntersectionObserver.mock.ts';
import '#test/mocks/ls.mock.ts';
import '#test/mocks/matchMedia.mock.ts';
import '#test/mocks/messages.mock.ts';
import '#test/mocks/navigation.mock.ts';
import '#test/mocks/navigator.mock.ts';
import { RESIZE_OBSERVERS } from '#test/mocks/ResizeObserver.mock.ts';
import '#test/mocks/scrollTo.mock.ts';
import '#test/mocks/state.mock.ts';
import '#test/mocks/variables.mock.ts';
import { useToasts } from '#lib/features/action-toast/stores/useToasts.ts';
import { resetSessionExpired } from '#lib/features/auth/sessionExpired.ts';
import { resetReplyCounts } from '#lib/features/comments/resetReplyCounts.ts';
import { resetWrittenComments } from '#lib/features/comments/resetWrittenComments.ts';
import { resetHideWindow } from '#lib/features/media-actions/resetHideWindow.ts';
import { resetListLikeCounts } from '#lib/features/media-actions/resetListLikeCounts.ts';
import { resetPendingOverrides } from '#lib/features/media-actions/resetPendingOverrides.ts';
import { resetReactionCounts } from '#lib/features/media-actions/resetReactionCounts.ts';
import { clearRequestLog } from '#lib/features/request-stats/requestLog.ts';
import { safeLocalStorage } from '#lib/utils/storage/safeLocalStorage.ts';
import { server } from '#mocks/server.ts';
import { nextFrame } from '#test/beds/promise/nextFrame.ts';
import { requestsLanded, watchFetch } from '#test/beds/request/fetchWatch.ts';
import { bodyUnlocked } from '#test/beds/scroll-lock/bodyUnlocked.ts';
import { watchIntervals } from '#test/beds/timer/watchIntervals.ts';
import { act, cleanup } from '@testing-library/svelte';
import process from 'node:process';
import { afterEach, beforeAll, beforeEach } from 'vitest';

process.env.TZ = 'UTC';

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
  const unwatchFetch = watchFetch();
  const stopIntervals = watchIntervals();

  // The worker runs another spec file next, which must find nothing of this one.
  return async () => {
    await requestsLanded();
    clearRequestLog();
    // A dropped read stays open for a second, and would close on the next file's fake clock.
    stopIntervals();
    unwatchFetch();
    server.close();
    // Last, since it never ends once a frame asked for under fake timers was dropped with them.
    if (typeof window !== 'undefined') await nextFrame();
  };
});
// A request a test leaves in flight lands on that test's handlers, before the resets below. They run
// here, since a held one is released only after every afterEach.
beforeEach(async () => {
  await requestsLanded();
  server.resetHandlers();
});
// The toast list is module state, so a toast would outlive its test.
beforeEach(() => {
  const { toasts, dismiss } = useToasts();
  toasts.subscribe((entries) => entries.forEach(({ id }) => dismiss(id)))
    .unsubscribe();
});
// A write pending or kept at a test's end, a Hide included, would leak its override into the next.
beforeEach(() => resetPendingOverrides());
// A Hide accepted at a test's end would ignore the next test's Hide within the window.
beforeEach(() => resetHideWindow());
// A like count stepped at a test's end would show over the next test's read of that List.
beforeEach(() => resetListLikeCounts());
// Reaction counts stepped at a test's end would show over the next test's read of that comment.
beforeEach(() => resetReactionCounts());
// A reply count stepped at a test's end would show over the next test's read of that comment.
beforeEach(() => resetReplyCounts());
// A comment written at a test's end would show over the next test's read of that title.
beforeEach(() => resetWrittenComments());
// An expired Session at a test's end would reach the next test's listeners.
beforeEach(() => resetSessionExpired());
// Every request a test sends is logged, and an unsaved entry or pending flush would outlive it.
beforeEach(() => clearRequestLog());
// An observer a test never disconnects would take a later test's resize.
beforeEach(() => RESIZE_OBSERVERS.clear());
// A stored preference or invalidation marker would carry into the next test.
beforeEach(() => {
  if (typeof window === 'undefined') return;
  safeLocalStorage.clear();
});
afterEach(async () => {
  if (typeof window === 'undefined') return;
  await act();
  cleanup();
  // Svelte leaves an unmounted page's title behind.
  document.title = '';
  // bits-ui unlocks body scroll on a timer that must not outlive jsdom.
  await bodyUnlocked();
});
