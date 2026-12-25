<script lang="ts" generics="T, K extends string, C extends TargetCard['card']">
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import PosterGrid from '$lib/components/media/PosterGrid.svelte';
  import WatchedFade from '$lib/components/media/WatchedFade.svelte';
  import SortControls from '$lib/components/menus/SortControls.svelte';
  import { applyEye } from '$lib/features/filters/applyEye.ts';
  import {
    type TargetCard,
    useEyeJudge,
  } from '$lib/features/filters/stores/useEyeJudge.ts';
  import { useWatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import type { CardedEntry } from '$lib/features/paging/stores/usePagedItems.ts';
  import { useSortParam } from '$lib/features/view-params/stores/useSortParam.ts';
  import type { SortableBlockProps } from './SortableBlockProps.ts';

  const {
    title,
    status,
    emptyText,
    sort: spec,
    toCard,
    grid,
    item: cell,
  }: SortableBlockProps<T, K, C> = $props();

  // Each caller passes a constant sort spec, so the store made here serves the block's whole life.
  // svelte-ignore state_referenced_locally
  const { sort, facts, select, reverse } = useSortParam(spec);
  const { states, set: setStates } = useWatchedFilter();
  const reading = useEyeJudge<CardedEntry<T, C>>(states);

  const sortedStatus = $derived.by(() => {
    if (status.kind !== 'ready') return status;
    const sorted = spec.apply({ items: status.data, sort: $sort });

    return {
      ...status,
      data: sorted.map((entry) => ({ entry, card: toCard(entry) })),
    };
  });

  const { status: shownStatus } = $derived(
    applyEye({ status: sortedStatus, judge: $reading.judge }),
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
      facts={$facts}
      onReverse={reverse}
      align="end"
    />
    <WatchedFilterMenu states={$states} onChange={setStates} />
  </div>
{/snippet}

<div class="trakt-sortable-block">
  <SectionState header={{ title, tools }} status={shownStatus} {emptyText}>
    <!-- Classic kept the header alone, with no empty text, when the filter hid every item. -->
    {#if shownRows.length > 0}
      <PosterGrid
        items={shownRows}
        {...grid}
        key={(row) => grid.key(row.item.entry)}
      >
        {#snippet item({ item: { entry, card }, isFaded })}
          <WatchedFade {isFaded}>
            {@render cell(entry, card)}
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
      gap: var(--icon-button-gap);
      height: var(--ni-0);
    }
  }
</style>
