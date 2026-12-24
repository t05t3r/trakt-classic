import type { CountStatProps } from '$lib/components/stats/CountStatProps.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

export type ListSocialStatsProps = {
  counts: Pick<
    MediaListSummary,
    'id' | 'likeCount' | 'commentCount' | 'allowComments'
  >;
  labelShown?: CountStatProps['labelShown'];
};
