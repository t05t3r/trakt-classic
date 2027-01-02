import type { ReadonlyURL } from '$app/state';

export type PaginationProps = {
  current: number;
  total: number;
  url: ReadonlyURL;
  label?: string;
};
