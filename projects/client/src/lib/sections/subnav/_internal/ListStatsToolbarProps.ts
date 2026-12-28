import type { ListSocialStatsProps } from '$lib/features/lists/components/ListSocialStatsProps.ts';
import type { ListDisplayType } from '$lib/features/lists/LIST_TYPES.ts';
import type { ListParams } from '$lib/features/lists/stores/useListParams.ts';
import type { WatchedPercentage } from '$lib/features/lists/stores/useWatchedPercentage.ts';
import type { CountedReading } from '$lib/features/paging/toKnownItemCount.ts';
import type { ToolbarHost } from '$lib/sections/subnav/ToolbarHost.ts';

export type ListStatsReading =
  & CountedReading
  & Readonly<{
    // The total runtime of the loaded items.
    minutes: number | undefined;
    // The whole List's runtime, shown in place of the loaded items' wherever known.
    // Undefined while it may still land, which holds back every stat; null for none.
    listMinutes: number | null | undefined;
  }>;

export type ListStatsToolbarProps<T extends ListDisplayType> = {
  // The screen's own instance, so the toolbar adds no second one.
  params: ListParams<T>;
  hasWatchedShare: boolean;
  // Undefined while it loads, which holds back every stat; null once it failed.
  watched?: WatchedPercentage | null;
  // The live values' reading; no stat shows until it is known.
  reading?: ListStatsReading;
  // A List's likes and comments, shown after the items; a Built-in list has none.
  socialCounts?: ListSocialStatsProps['counts'];
  host: ToolbarHost;
};
