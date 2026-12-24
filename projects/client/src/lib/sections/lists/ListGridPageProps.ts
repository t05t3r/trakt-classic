import type { ListSocialStatsProps } from '$lib/features/lists/components/ListSocialStatsProps.ts';
import type { ListDisplayType } from '$lib/features/lists/LIST_TYPES.ts';
import type {
  ListItems,
  ListItemsValues,
} from '$lib/features/lists/stores/useListItems.ts';
import type { ListParams } from '$lib/features/lists/stores/useListParams.ts';
import type { UserCoverChoice } from '$lib/sections/layout/UserCoverChoice.ts';
import type { ListItemsSectionProps } from './ListItemsSectionProps.ts';

export type ListGridDescriptor = Readonly<{
  heading: NonNullable<ListItemsSectionProps<unknown>['heading']>;
  // Shown when the list itself is empty; a filtered empty page says so instead.
  emptyText: string;
  // Whether each card carries its rank badge.
  hasRank: boolean;
  // Whether each card carries the favourite quick-icon.
  hasFavorite: boolean;
  // Whether the toolbar shows the watched share.
  hasWatchedShare: boolean;
  // A List's likes and comments for the toolbar; a Built-in list has none.
  socialCounts?: ListSocialStatsProps['counts'];
}>;

export type ListGridPageProps<T extends ListDisplayType> = {
  // The screen's own instance, so the page adds no second one.
  params: ListParams<T>;
  read: (values: ListItemsValues<T>) => ListItems;
  list: ListGridDescriptor;
  // Without it, the page sits under the own cover's Lists tab, with the fade.
  ownerCover?: Extract<UserCoverChoice, { owner: unknown }>;
};
