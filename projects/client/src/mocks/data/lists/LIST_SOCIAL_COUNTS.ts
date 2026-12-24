import type { ListSocialStatsProps } from '$lib/features/lists/components/ListSocialStatsProps.ts';

// Its id is not among the Lists the default liked Lists read holds.
export const LIST_SOCIAL_COUNTS: ListSocialStatsProps['counts'] = {
  id: 13579,
  likeCount: 4161,
  commentCount: 2,
  allowComments: true,
};
