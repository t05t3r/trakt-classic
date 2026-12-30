import { isTraktSlug } from './isTraktSlug.ts';

// Classic or Trakt's API has a list under each of these words, never a title.
const LIST_SEGMENTS: ReadonlySet<string> = new Set([
  'trending',
  'popular',
  'anticipated',
  'recommendations',
  'recommended',
  'boxoffice',
  'watched',
  'favorited',
  'played',
  'collected',
  'updates',
]);

export function isSummarySlug(value: string): boolean {
  return isTraktSlug(value) && !LIST_SEGMENTS.has(value);
}
