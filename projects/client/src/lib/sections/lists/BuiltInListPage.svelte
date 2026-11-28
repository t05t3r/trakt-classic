<script lang="ts">
  import PosterGrid from '$lib/components/media/PosterGrid.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListGridCard from '$lib/features/lists/components/ListGridCard.svelte';
  import {
    LIST_TYPES,
    type ListDisplayType,
  } from '$lib/features/lists/LIST_TYPES.ts';
  import {
    type ListItems,
    type ListItemsValues,
    useListItems,
  } from '$lib/features/lists/stores/useListItems.ts';
  import { useListParams } from '$lib/features/lists/stores/useListParams.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import ListStatsToolbar from '$lib/sections/subnav/ListStatsToolbar.svelte';
  import { combineLatest, EMPTY, map } from 'rxjs';
  import { BUILT_IN_LISTS } from './_internal/BUILT_IN_LISTS.ts';
  import ListItemsPage from './ListItemsPage.svelte';
  import ListReader from './ListReader.svelte';

  type BuiltInListPageProps = {
    list: keyof typeof BUILT_IN_LISTS;
    slug: string;
  };

  const { list, slug }: BuiltInListPageProps = $props();

  // Each route passes a constant list, so the params made here serve the page's whole life.
  // svelte-ignore state_referenced_locally
  const params = useListParams<ListDisplayType>({ types: LIST_TYPES[list] });
  const built = $derived(BUILT_IN_LISTS[list]);
  const values = combineLatest({
    sort: params.sort,
    type: params.type,
    genre: params.genre,
    page: params.page,
  });

  type Values = ListItemsValues<ListDisplayType>;

  type ShareReading = Readonly<{
    itemCount: number | undefined;
    watched: ListItems['watched'];
  }>;

  const readItems = (current: Values) => {
    const items = useListItems({ list, params, values: current });

    return items.reading.pipe(
      map((reading) => ({ ...reading, watched: items.watched })),
    );
  };

  // The toolbar outlives a values change, so the share is keyed on the values with the count.
  const toShareValues = (current: Values, reading: ShareReading | undefined) =>
    built.hasWatchedShare && reading?.itemCount !== undefined
      ? { values: current, count: reading.itemCount }
      : undefined;
</script>

<PageTitle title={built.title()} />

<ListItemsPage
  values={$values}
  read={readItems}
  selected="lists"
  heading={{
    title: built.title(),
    href: built.href(slug),
    description: built.description(),
  }}
  emptyText={(_, reading) =>
    reading?.isFiltered ? m.text_lists_empty_filtered() : built.emptyText()}
>
  {#snippet toolbar({ values: current, reading, host })}
    <!-- The share's values come only with a reading, so EMPTY only answers the type. -->
    <ListReader
      values={toShareValues(current, reading)}
      read={({ count }) => reading?.watched(count) ?? EMPTY}
    >
      {#snippet children(latest, key)}
        <ListStatsToolbar
          {params}
          hasWatchedShare={built.hasWatchedShare}
          watched={latest?.key === key ? latest.reading : undefined}
          itemCount={reading?.itemCount}
          minutes={reading?.minutes}
          pageCount={reading?.pages.total}
          {host}
        />
      {/snippet}
    </ListReader>
  {/snippet}
  {#snippet grid(rows, current)}
    <PosterGrid
      items={rows}
      key={(row) => row.entry.key}
      art={current.type === 'episode' ? 'fanart' : undefined}
    >
      {#snippet item(row, art)}
        <ListGridCard
          entry={row.entry}
          card={row.card}
          droppedAt={row.droppedAt}
          isFaded={row.isFaded}
          sortBy={current.sort.by}
          hasRank={built.hasRank}
          favorite={built.hasFavorite}
          {art}
        />
      {/snippet}
    </PosterGrid>
  {/snippet}
</ListItemsPage>
