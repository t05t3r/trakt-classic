<script lang="ts">
  import ClearButton from '$lib/components/buttons/ClearButton.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import {
    type ProgressItemsValues,
    useProgressItems,
  } from '$lib/features/progress/stores/useProgressItems.ts';
  import { useProgressParams } from '$lib/features/progress/stores/useProgressParams.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import ListItemsPage from '$lib/sections/lists/ListItemsPage.svelte';
  import ToolbarFilterBand from '$lib/sections/lists/ToolbarFilterBand.svelte';
  import ProgressToolbar from '$lib/sections/subnav/ProgressToolbar.svelte';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { combineLatest } from 'rxjs';
  import ProgressRow from './ProgressRow.svelte';

  const { filters }: { filters: string } = $props();

  const toEmptyText = (
    { filters, show, hidesCompleted }: ProgressItemsValues,
  ) => {
    if (show !== null) return m.text_progress_empty_show();
    // Hide filters the dropped rows before they are read, so an empty read cannot tell why.
    if (filters.view === 'dropped') return m.list_placeholder_dropped_shows();
    if (hidesCompleted) return m.text_progress_empty_hidden();

    return m.text_progress_empty_watched();
  };

  const params = useProgressParams(fromRune(() => filters));
  const values = combineLatest({
    filters: params.filters,
    hidesCompleted: params.hidesCompleted,
    show: params.show,
    page: params.page,
  });

  // Every read emits on subscribe, so the dropped view's values never meet the watched view's
  // reading; the page holds the watched rows, busy, until the dropped read is ready.
  const readItems = (current: ProgressItemsValues) =>
    useProgressItems({
      values: current,
      watched: params.watched,
      replacePage: params.replacePage,
    });

  const pageTitle = $derived(
    $values?.filters.view === 'dropped'
      ? m.page_title_progress_dropped()
      : m.page_title_progress(),
  );
</script>

<PageTitle title={pageTitle} />

<ListItemsPage
  values={$values}
  read={readItems}
  coverChoice={{ selected: 'progress' }}
  emptyText={toEmptyText}
  cellSelector=".trakt-progress-list > li"
>
  {#snippet toolbar({ values: current, reading, host })}
    <ToolbarFilterBand filter={current.show}>
      {#snippet toolbar()}
        <ProgressToolbar {params} stats={reading?.stats} {host} />
      {/snippet}
      {#snippet band()}
        <ClearButton
          label={m.button_text_progress_all()}
          isLabelShown
          onclick={params.clearShow}
        />
      {/snippet}
    </ToolbarFilterBand>
  {/snippet}
  {#snippet grid(rows)}
    <ul class="trakt-progress-list" role="list">
      {#each rows as row (row.entry.show.id)}
        <li>
          <ProgressRow
            row={row.entry}
            isFaded={row.isFaded}
            droppedAt={row.droppedAt}
          />
        </li>
      {/each}
    </ul>
  {/snippet}
</ListItemsPage>

<style lang="scss">
  .trakt-progress-list {
    margin: var(--ni-0);
    padding: var(--ni-0);
    list-style: none;

    > li + li {
      border-block-start: var(--border-thickness-xxs) solid var(--divider-rule);
    }
  }
</style>
