import { screen } from '@testing-library/svelte';

// The page links' navigations, in document order.
export const pagers = (): ReadonlyArray<HTMLElement> =>
  screen.queryAllByRole('navigation', { name: /^Pagination/ });
