import type { ReadonlyURL } from '$app/state';
import { type SearchParamWrite, withSearchParams } from './withSearchParams.ts';

type ToHrefKeepingSearchParams<Path extends string> = {
  // The page the link stands on.
  url: ReadonlyURL;
  path: Path;
  params?: SearchParamWrite;
};

// Keeps the path literal in the type, as a link's typed href needs.
export function toHrefKeepingSearch<Path extends string>({
  url,
  path,
  params = {},
}: ToHrefKeepingSearchParams<Path>): `${Path}${string}` {
  const { search } = withSearchParams({ url, params });

  return `${path}${search}`;
}
