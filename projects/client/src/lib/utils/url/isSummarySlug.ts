// Classic's list pages share the summary path, so their kinds never name a title.
const LIST_KINDS: ReadonlySet<string> = new Set([
  'trending',
  'popular',
  'anticipated',
  'recommendations',
  'boxoffice',
  'watched',
  'favorited',
]);

export function isSummarySlug(value: string): boolean {
  return !LIST_KINDS.has(value);
}
