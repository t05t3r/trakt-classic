import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';

export type ListSocialStatsProps = {
  counts: Pick<MediaListSummary, 'id' | 'likeCount'>;
  // `row` boxes the likes as a list row does; unset, they are a toolbar's stat.
  variant?: 'row';
};
