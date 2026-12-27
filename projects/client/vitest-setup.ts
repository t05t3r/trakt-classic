//https://github.com/testing-library/jest-dom?tab=readme-ov-file#with-vitest
import '@testing-library/jest-dom/vitest';
import '$test/mocks/animate.mock.ts';
import '$test/mocks/env.mock.ts';
import '$test/mocks/IntersectionObserver.mock.ts';
import '$test/mocks/ls.mock.ts';
import '$test/mocks/matchMedia.mock.ts';
import '$test/mocks/messages.mock.ts';
import '$test/mocks/navigation.mock.ts';
import '$test/mocks/navigator.mock.ts';
import { RESIZE_OBSERVERS } from '$test/mocks/ResizeObserver.mock.ts';
import '$test/mocks/scrollTo.mock.ts';
import '$test/mocks/state.mock.ts';
import '$test/mocks/variables.mock.ts';
import { useToasts } from '$lib/features/action-toast/stores/useToasts.ts';
import { resetSessionExpired } from '$lib/features/auth/sessionExpired.ts';
import { resetReplyCounts } from '$lib/features/comments/resetReplyCounts.ts';
import { resetWrittenComments } from '$lib/features/comments/resetWrittenComments.ts';
import { resetHideWindow } from '$lib/features/media-actions/resetHideWindow.ts';
import { resetListLikeCounts } from '$lib/features/media-actions/resetListLikeCounts.ts';
import { resetPendingOverrides } from '$lib/features/media-actions/resetPendingOverrides.ts';
import { resetReactionCounts } from '$lib/features/media-actions/resetReactionCounts.ts';
import { clearRequestLog } from '$lib/features/request-stats/requestLog.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { server } from '$mocks/server.ts';
import { bodyUnlocked } from '$test/beds/scroll-lock/bodyUnlocked.ts';
import { act, cleanup } from '@testing-library/svelte';
import process from 'node:process';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';

process.env.TZ = 'UTC';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  vi.clearAllMocks();
  server.resetHandlers();
});
// The toast list is module state, so a toast would outlive its test.
afterEach(() => {
  const { toasts, dismiss } = useToasts();
  toasts.subscribe((entries) => entries.forEach(({ id }) => dismiss(id)))
    .unsubscribe();
});
// A write pending or kept at a test's end, a Hide included, would leak its override into the next.
afterEach(() => resetPendingOverrides());
// A Hide accepted at a test's end would ignore the next test's Hide within the window.
afterEach(() => resetHideWindow());
// A like count stepped at a test's end would show over the next test's read of that List.
afterEach(() => resetListLikeCounts());
// Reaction counts stepped at a test's end would show over the next test's read of that comment.
afterEach(() => resetReactionCounts());
// A reply count stepped at a test's end would show over the next test's read of that comment.
afterEach(() => resetReplyCounts());
// A comment written at a test's end would show over the next test's read of that title.
afterEach(() => resetWrittenComments());
// An expired Session at a test's end would reach the next test's listeners.
afterEach(() => resetSessionExpired());
// Every request a test sends is logged, and an unsaved entry or pending flush would outlive it.
afterEach(() => clearRequestLog());
// An observer a test never disconnects would take a later test's resize.
afterEach(() => RESIZE_OBSERVERS.clear());
// A stored preference or invalidation marker would carry into the next test.
afterEach(() => {
  if (typeof window === 'undefined') return;
  safeLocalStorage.clear();
});
afterEach(async () => {
  if (typeof window === 'undefined') return;
  await act();
  cleanup();
  // bits-ui unlocks body scroll on a timer that must not outlive jsdom.
  await bodyUnlocked();
});
afterAll(() => server.close());
