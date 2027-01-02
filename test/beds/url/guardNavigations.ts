import { beforeNavigate, goto } from '$app/navigation';
import type { RouteId } from '$app/types';
import { fireNavigation } from '#test/beds/url/fireNavigation.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { onTestFinished, vi } from 'vitest';

type GuardNavigationsParams = {
  // The tab's history, opened at its last entry.
  entries: ReadonlyArray<string>;
  routeOf: (url: URL) => RouteId;
};

type Attempt = {
  type: 'goto' | 'link' | 'popstate';
  to: string;
  delta?: number;
};

const toPath = (url: string | URL): string => {
  const { pathname, search } = new URL(url, window.location.href);
  return `${pathname}${search}`;
};

/**
 * Every goto, link and step through the history asks the beforeNavigate
 * callbacks first, as in SvelteKit, and lands at once unless one cancels it.
 */
export function guardNavigations(
  { entries, routeOf }: GuardNavigationsParams,
) {
  const tab = { entries: [...entries], index: entries.length - 1 };
  const show = () => openAt(tab.entries.at(tab.index) ?? '/');
  show();

  const isStopped = (attempt: Attempt) =>
    fireNavigation(beforeNavigate, {
      ...attempt,
      from: toPath(window.location.href),
      routeOf,
    });

  const push = (type: 'goto' | 'link', to: string) => {
    if (isStopped({ type, to })) return;
    tab.entries = [...tab.entries.slice(0, tab.index + 1), to];
    tab.index += 1;
    show();
  };

  vi.mocked(goto).mockImplementation((url) => {
    push('goto', toPath(url));
    return Promise.resolve();
  });
  const go = vi.spyOn(window.history, 'go').mockImplementation((delta = 0) => {
    const to = tab.entries.at(tab.index + delta);
    if (to === undefined) return;
    if (isStopped({ type: 'popstate', to, delta })) return;
    tab.index += delta;
    show();
  });
  onTestFinished(() => {
    vi.mocked(goto).mockReset();
    go.mockRestore();
  });

  return {
    follow: (to: string) => push('link', to),
    goBack: () => window.history.go(-1),
    shownPath: () => toPath(window.location.href),
  };
}
