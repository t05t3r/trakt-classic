import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

// A catalogue List's slug ends in -collection, yet it is no film's collection.
const CATALOGUE_LIST_SLUGS: ReadonlySet<string> = new Set([
  'the-criterion-collection',
]);

export function toCollection(
  officialLists: ReadonlyArray<MediaListSummary> | undefined,
): MediaListSummary | undefined {
  return officialLists?.find(({ slug }) =>
    slug.endsWith('-collection') && !CATALOGUE_LIST_SLUGS.has(slug)
  );
}
