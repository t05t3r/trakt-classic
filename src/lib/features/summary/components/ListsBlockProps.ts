import type { ResolvedPathname } from '$app/types';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { TargetId } from '#lib/requests/models/TargetId.ts';
import type { TitleListsType } from '#lib/requests/models/TitleListsType.ts';
import type { ListsByType } from '../_internal/ListsByType.ts';

export type ListsBlockProps = {
  status: SectionStatus<ListsByType>;
  // The title whose Lists Mine reads.
  target: TargetId;
  // The title lists page of a type.
  urlOf: (type: TitleListsType) => ResolvedPathname;
};
