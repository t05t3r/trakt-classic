<script lang="ts" generics="T, K extends string">
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import PosterGrid from '$lib/components/media/PosterGrid.svelte';
  import WatchedFade from '$lib/components/media/WatchedFade.svelte';
  import SortControls from '$lib/components/menus/SortControls.svelte';
  import { useWatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
  import { toWatchedRows } from '$lib/features/filters/toWatchedRows.ts';
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import { useSortParam } from '$lib/features/view-params/stores/useSortParam.ts';
  import type { SortableBlockProps } from './SortableBlockProps.ts';

  const {
    title,
    status,
    emptyText,
    sort: spec,
    isWatched,
    watchedStatus,
    grid,
    item: cell,
  }: SortableBlockProps<T, K> = $props();

  // Each caller passes a constant sort spec, so the store made here serves the block's whole life.
  // svelte-ignore state_referenced_locally
  const { sort, facts, select, reverse } = useSortParam(spec);
  const { filter, set: setFilter } = useWatchedFilter();

  const sortedStatus = $derived.by(() => {
    if (status.kind !== 'ready') return status;
    return { ...status, data: spec.apply({ items: status.data, sort: $sort }) };
  });

  const shownStatus = $derived(
    toWatchedRows({
      status: sortedStatus,
      filter: $filter,
      known: watchedStatus,
      isWatched,
    }),
  );

  const shownRows = $derived(
    shownStatus.kind === 'ready' ? shownStatus.data : [],
  );

  const sortChoices = $derived(
    spec.sorts.map(({ by }) => ({ value: by, label: spec.labels[by]() })),
  );
</script>

{#snippet tools()}
  <div class="sort-wrapper">
    <SortControls
      value={$sort.by}
      choices={sortChoices}
      onSelect={select}
      pressed={$facts.isReversed}
      onReverse={reverse}
      font="heading"
    >
      {#snippet toggles()}
        <WatchedFilterMenu value={$filter} onValueChange={setFilter} />
      {/snippet}
    </SortControls>
  </div>
{/snippet}

<div class="trakt-sortable-block">
  <SectionState header={{ title, tools }} status={shownStatus} {emptyText}>
    <!-- Classic kept the header alone, with no empty text, when the filter hid every item. -->
    {#if shownRows.length > 0}
      <PosterGrid
        items={shownRows}
        {...grid}
        key={(row) => grid.key(row.item)}
      >
        {#snippet item(row)}
          <WatchedFade isFaded={row.isFaded}>
            {@render cell(row.item)}
          </WatchedFade>
        {/snippet}
      </PosterGrid>
    {/if}
  </SectionState>
</div>

<style lang="scss">
  .trakt-sortable-block {
    // Classic floated the sort controls out of the title's line, so they add no height to it.
    .sort-wrapper {
      display: flex;
      align-items: center;
      height: var(--ni-0);
    }
  }
</style>
