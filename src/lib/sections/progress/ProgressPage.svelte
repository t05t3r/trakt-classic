<script lang="ts">
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import FilterBanner from '#lib/components/headers/FilterBanner.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import ListOwner from '#lib/features/lists/components/ListOwner.svelte';
  import ListPosterFan from '#lib/features/lists/components/ListPosterFan.svelte';
  import type { ProgressReading } from '#lib/features/progress/ProgressReading.ts';
  import {
    type ProgressItemsValues,
    useProgressItems,
  } from '#lib/features/progress/stores/useProgressItems.ts';
  import { useProgressListRow } from '#lib/features/progress/stores/useProgressListRow.ts';
  import { useProgressParams } from '#lib/features/progress/stores/useProgressParams.ts';
  import PageTitle from '#lib/sections/layout/PageTitle.svelte';
  import ListItemsPage from '#lib/sections/lists/ListItemsPage.svelte';
  import ToolbarFilterBand from '#lib/sections/lists/ToolbarFilterBand.svelte';
  import ProgressToolbar from '#lib/sections/subnav/ProgressToolbar.svelte';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import IconX from '@tabler/icons-svelte/icons/x';
  import { combineLatest, filter } from 'rxjs';
  import ProgressRow from './ProgressRow.svelte';

  const { filters }: { filters: string } = $props();

  const toEmptyText = (
    { filters, hidden, term, show, list }: ProgressItemsValues,
    reading: ProgressReading | undefined,
  ) => {
    if (term !== '') return m.text_lists_empty_filtered();

    const isEmptiedByHide = reading?.isEmptiedByHide ?? false;
    const isDropped = filters.view === 'dropped';
    const hidesWatchedAtMost = Object.keys(hidden)
      .every((state) => state === 'watched');

    if (isEmptiedByHide && (isDropped || !hidesWatchedAtMost)) {
      return m.text_lists_empty_filtered();
    }
    if (isDropped) return m.list_placeholder_dropped_shows();
    if (show !== null) return m.text_progress_empty_show();
    if (list !== null) return m.text_progress_empty_list();
    if (isEmptiedByHide) return m.text_progress_empty_hidden();

    return m.text_progress_empty_watched();
  };

  const params = useProgressParams(fromRune(() => filters));
  const values = combineLatest({
    filters: params.filters,
    hidden: params.hidden,
    term: params.terms.term,
    show: params.show,
    list: params.list,
    page: params.page,
  });
  const { narrowing } = params;

  const listRow = useProgressListRow(
    params.list.pipe(filter((list) => list !== null)),
  );

  // Every read emits on subscribe, so the dropped view's values never meet the watched view's
  // reading; the page holds the rows it shows, busy, until a List's read is ready.
  const readItems = (current: ProgressItemsValues) =>
    useProgressItems({
      values: current,
      states: params.states,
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
  hiddenHeading={pageTitle}
  emptyText={toEmptyText}
  cellSelector=".trakt-progress-list > li"
>
  {#snippet toolbar({ reading, host })}
    <ToolbarFilterBand filter={$narrowing ?? null}>
      {#snippet toolbar()}
        <ProgressToolbar {params} stats={reading?.stats} {host} />
      {/snippet}
      {#snippet band({ show, list })}
        <div class="progress-filter-band">
          {#if list !== null}
            <div class="progress-list-banner">
              <FilterBanner
                line={m.text_progress_list_filter()}
                name={$listRow?.name}
                clearLabel={m.link_label_progress_list_all()}
                onClear={params.clearList}
              >
                {#snippet image()}
                  <ListPosterFan
                    posters={$listRow?.posters}
                    count={$listRow?.count}
                  />
                {/snippet}
                {#snippet below()}
                  {#if $listRow}
                    <ListOwner user={$listRow.user} />
                  {/if}
                {/snippet}
              </FilterBanner>
            </div>
          {/if}
          {#if show !== null}
            <BorderedButton
              label={m.button_text_progress_all()}
              glyphColor="tertiary"
              onclick={params.clearShow}
            >
              {#snippet glyph()}<IconX />{/snippet}
            </BorderedButton>
          {/if}
        </div>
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
  // The List's banner and the show's button stack while both narrow the page.
  .progress-filter-band {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-20);

    .progress-list-banner {
      align-self: stretch;
    }
  }

  .trakt-progress-list {
    margin: var(--ni-0);
    padding: var(--ni-0);
    list-style: none;

    > li + li {
      border-block-start: var(--border-thickness-xxs) solid var(--divider-rule);
    }
  }
</style>
