import { page, type ReadonlyURL } from '$app/state';
import type { ResolvedPathname } from '$app/types';
import { landNavigations } from '#test/beds/url/landNavigations.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { onTestFinished, vi } from 'vitest';

const windowUrl = () => new URL(window.location.href);

// As in SvelteKit, page.url is a rune each landing gives a new URL object, so fromRune sees the same path land too.
export function followNavigations(
  pathname: ResolvedPathname,
  search: `?${string}` | '' = '',
): void {
  openAt(`${pathname}${search}`);
  let current = $state.raw(windowUrl());
  const url = vi
    .spyOn<{ url: ReadonlyURL }, 'url'>(page, 'url', 'get')
    .mockImplementation(() => current);
  landNavigations({
    onLanded: () => {
      current = windowUrl();
    },
  });
  onTestFinished(() => {
    url.mockRestore();
  });
}
