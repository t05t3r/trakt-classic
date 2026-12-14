import { toPageSearch } from '$lib/utils/url/toPageSearch.ts';
import { withSearchParams } from '$lib/utils/url/withSearchParams.ts';

export function toPageHref({ url, page }: { url: URL; page: number }): string {
  const next = withSearchParams({
    url,
    params: toPageSearch(page),
  });

  return `${next.pathname}${next.search}`;
}
