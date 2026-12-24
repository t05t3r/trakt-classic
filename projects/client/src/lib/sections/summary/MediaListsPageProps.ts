import type { Pathname } from '$app/types';
import type { useMediaListsPage } from '$lib/features/summary/stores/useMediaListsPage.ts';
import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';
import type { SummaryHead } from './_internal/SummaryFrameProps.ts';

export type MediaListsPageProps = {
  // The title's head, its breadcrumb already led by Lists.
  head: SummaryHead;
  type: TitleListsType;
  listsQueryOf: Parameters<typeof useMediaListsPage>[0]['listsQueryOf'];
  // The title lists page of a type.
  urlOf: (type: TitleListsType) => Pathname;
};
