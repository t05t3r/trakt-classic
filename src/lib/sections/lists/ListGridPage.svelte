<script lang="ts" generics="T extends ListDisplayType">
  import PosterGrid from '#lib/components/media/PosterGrid.svelte';
  import { toEmptyViewText } from '#lib/features/filters/toEmptyViewText.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import ListGridCard from '#lib/features/lists/components/ListGridCard.svelte';
  import type { ListDisplayType } from '#lib/features/lists/LIST_TYPES.ts';
  import type {
    ListItems,
    ListItemsValues,
  } from '#lib/features/lists/stores/useListItems.ts';
  import PageTitle from '#lib/sections/layout/PageTitle.svelte';
  import ListStatsToolbar from '#lib/sections/subnav/ListStatsToolbar.svelte';
  import { combineLatest, EMPTY, map } from 'rxjs';
  import type { ListGridPageProps } from './ListGridPageProps.ts';
  import ListItemsPage from './ListItemsPage.svelte';
  import ListReader from '#lib/features/query/ListReader.svelte';

  const { params, read, list, ownerCover }: ListGridPageProps<T> = $props();

  const values = $derived(
    combineLatest({
      sort: params.sort,
      type: params.type,
      genre: params.genre,
      hidden: params.hidden,
      term: params.terms.term,
      page: params.page,
    }),
  );

  type Values = ListItemsValues<T>;

  type ShareReading = Readonly<{
    itemCount: number | undefined;
    watched: ListItems['watched'];
  }>;

  const readItems = (current: Values) => {
    const items = read(current);

    return items.reading.pipe(
      map((reading) => ({ ...reading, watched: items.watched })),
    );
  };

  // The toolbar outlives a values change, so the share is keyed on the values with the count.
  const toShareValues = (current: Values, reading: ShareReading | undefined) =>
    list.hasWatchedShare && reading?.itemCount !== undefined
      ? { values: current, count: reading.itemCount }
      : undefined;
</script>

<PageTitle title={list.heading.title} />

<ListItemsPage
  values={$values}
  read={readItems}
  coverChoice={ownerCover ?? { selected: 'lists', hasFade: true }}
  heading={list.heading}
  emptyText={(_, reading) =>
    toEmptyViewText({
      reading,
      own: reading?.isFiltered
        ? m.text_lists_empty_filtered()
        : list.emptyText,
    })}
>
  {#snippet toolbar({ values: current, reading, host })}
    <!-- The share's values come only with a reading, so EMPTY only answers the type. -->
    <ListReader
      values={toShareValues(current, reading)}
      read={({ count }) => reading?.watched(count) ?? EMPTY}
    >
      {#snippet children(watched)}
        <ListStatsToolbar
          {params}
          hasWatchedShare={list.hasWatchedShare}
          socialCounts={list.socialCounts}
          {watched}
          {reading}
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
          hasRank={list.hasRank}
          favorite={list.hasFavorite}
          {art}
        />
      {/snippet}
    </PosterGrid>
  {/snippet}
</ListItemsPage>
