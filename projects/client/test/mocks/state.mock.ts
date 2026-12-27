import { afterEach, vi } from 'vitest';
import { openAt } from '$test/beds/url/openAt.ts';

const page = vi.hoisted(() => ({
  get url() {
    return new URL(window.location.href);
  },
  route: {
    id: null,
  },
  error: null as App.Error | null,
  state: {},
}));

// The build the page runs is the live one; a spec spies on `check` for a newer one.
const updated = vi.hoisted(() => ({
  current: false,
  check: () => Promise.resolve(false),
}));

// No navigation is in flight; a spec starts one with startNavigation.
vi.mock('$app/state', async () => {
  const { navigating } = await import('$test/mocks/navigating.svelte.ts');
  return { page, navigating, updated };
});

afterEach(() => {
  page.error = null;
  page.route.id = null;
});

// Server-side specs run without a window.
if (typeof window !== 'undefined') {
  const initialHref = window.location.href;

  afterEach(() => {
    openAt(initialHref);
  });
}
