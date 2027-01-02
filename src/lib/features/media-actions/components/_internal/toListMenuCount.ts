import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { NeverEmptyStatus, SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { ListMembership } from '#lib/features/media-actions/stores/useListMemberships.ts';
import { toUnsettledStatus } from '#lib/features/query/toUnsettledStatus.ts';

type ListMenuCount = Readonly<{ on: number; total: number }>;

type ListMenuCountProps = {
  // The reads that tell which Lists there are.
  lists: ReadonlyArray<SectionStatus<unknown>>;
  // One per List of the menu, the watchlist's too; undefined while its store has read nothing.
  memberships: ReadonlyArray<Pick<ListMembership, 'isListed' | 'status'> | undefined>;
};

export function toListMenuCount({
  lists,
  memberships,
}: ListMenuCountProps): NeverEmptyStatus<ListMenuCount> {
  const statuses = memberships.map((membership) => membership?.status ?? LOADING_STATUS);

  return (
    toUnsettledStatus([...lists, ...statuses]) ?? {
      kind: 'ready',
      data: {
        on: memberships.filter((membership) => membership?.isListed).length,
        total: memberships.length,
      },
    }
  );
}
