import type { MediaComment } from '#lib/requests/models/MediaComment.ts';

type Reactions = MediaComment['reactions'];

type RankedReactionsParams = {
  // As Trakt last sent them, in its own order.
  read: Reactions;
  // The same kinds, with the counts to show.
  shown: Reactions;
};

// Ranked by the read's counts, so a press moves no kind; equal ones keep the read's order.
export function toRankedReactions(
  { read, shown }: RankedReactionsParams,
): Reactions {
  const counts = new Map(read.map(({ type, count }) => [type, count]));
  const rankOf = ({ type }: Reactions[number]) => counts.get(type) ?? 0;

  return shown.toSorted((one, other) => rankOf(other) - rankOf(one));
}
