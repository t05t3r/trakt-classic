import type { ResolvedPathname } from '$app/types';

export type NeighbourLinksProps = {
  previous?: ResolvedPathname;
  next?: ResolvedPathname;
  previousLabel: string;
  nextLabel: string;
};
