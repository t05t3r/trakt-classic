<script lang="ts">
  import DividedPosterGrid from '$lib/components/media/DividedPosterGrid.svelte';
  import HistoryGridCard from '$lib/features/history/components/HistoryGridCard.svelte';
  import HistoryItemBanner from '$lib/features/history/components/HistoryItemBanner.svelte';
  import {
    type HistoryItemsValues,
    useHistoryItems,
  } from '$lib/features/history/stores/useHistoryItems.ts';
  import { useHistoryParams } from '$lib/features/history/stores/useHistoryParams.ts';
  import { useHistoryStats } from '$lib/features/history/stores/useHistoryStats.ts';
  import { toKnownItemCount } from '$lib/features/paging/toKnownItemCount.ts';
  import { toPlayMinutes } from '$lib/features/history/toPlayMinutes.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toTargetKey } from '$lib/features/media-actions/toTargetKey.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import ListItemsPage from '$lib/sections/lists/ListItemsPage.svelte';
  import ToolbarFilterBand from '$lib/sections/lists/ToolbarFilterBand.svelte';
  import HistoryToolbar from '$lib/sections/subnav/HistoryToolbar.svelte';
  import { useDividers } from '$lib/stores/useDividers.ts';
  import { hasDateRange } from '$lib/utils/date/hasDateRange.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { combineLatest } from 'rxjs';

  const { filters }: { filters: string } = $props();

  const toEmptyText = ({ type, genres, range }: HistoryItemsValues) => {
    if (hasDateRange(range)) return m.text_history_empty_range();
    if (type !== 'all' || genres !== null) return m.text_lists_empty_filtered();

    return m.text_history_empty();
  };

  const params = useHistoryParams(fromRune(() => filters));
  const values = combineLatest({
    type: params.type,
    item: params.item,
    genres: params.genres,
    range: params.range,
    page: params.page,
  });

  const stats = useHistoryStats(params);

  const dividers = useDividers();
  const { shown } = dividers;
</script>

<PageTitle title={m.page_title_history()} />

<ListItemsPage
  values={$values}
  read={(current) =>
    useHistoryItems({ values: current, replacePage: params.replacePage })}
  coverChoice={{ selected: 'history' }}
  hiddenHeading={m.page_title_history()}
  emptyText={toEmptyText}
>
  {#snippet toolbar({ values: current, reading, host })}
    <ToolbarFilterBand filter={current.item}>
      {#snippet toolbar()}
        <HistoryToolbar
          {params}
          {dividers}
          itemCount={toKnownItemCount(reading)}
          totals={$stats}
          {host}
        />
      {/snippet}
      {#snippet band(item)}
        {#key toTargetKey(item.type, item.id)}
          <HistoryItemBanner
            {item}
            entry={reading?.entries?.at(0)}
            isEmpty={reading?.status.kind === 'empty'}
            onClear={params.clearItem}
          />
        {/key}
      {/snippet}
    </ToolbarFilterBand>
  {/snippet}
  {#snippet grid(rows, current, resetKey)}
    <DividedPosterGrid
      items={rows}
      divided={$shown}
      {resetKey}
      dayOf={(row) => row.entry.watchedAt}
      minutesOf={current.type === 'shows'
        ? undefined
        : (row) => toPlayMinutes(row.entry)}
      key={(row) => row.entry.key}
      art={current.type === 'episodes' ? 'fanart' : undefined}
    >
      {#snippet item(row, art)}
        <HistoryGridCard {row} {art} />
      {/snippet}
    </DividedPosterGrid>
  {/snippet}
</ListItemsPage>
