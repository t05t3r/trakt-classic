<script lang="ts">
  import DividedPosterGrid from '$lib/components/media/DividedPosterGrid.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { isHiddenAll } from '$lib/features/paging/isHiddenAll.ts';
  import { toKnownItemCount } from '$lib/features/paging/toKnownItemCount.ts';
  import RatingGridCard from '$lib/features/ratings/components/RatingGridCard.svelte';
  import {
    type RatingsItemsValues,
    type RatingsReading,
    useRatingsItems,
  } from '$lib/features/ratings/stores/useRatingsItems.ts';
  import { useRatingsParams } from '$lib/features/ratings/stores/useRatingsParams.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import ListItemsPage from '$lib/sections/lists/ListItemsPage.svelte';
  import RatingsToolbar from '$lib/sections/subnav/RatingsToolbar.svelte';
  import { useDividers } from '$lib/stores/useDividers.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { combineLatest } from 'rxjs';

  const { filters }: { filters: string } = $props();

  const toEmptyText = (
    { type, rating }: RatingsItemsValues,
    read: RatingsReading | undefined,
  ) => {
    if (type !== 'all' || rating !== 'all') {
      return m.text_lists_empty_filtered();
    }
    if (read && isHiddenAll(read)) return m.text_lists_empty_filtered();

    return m.list_placeholder_ratings();
  };

  const params = useRatingsParams(fromRune(() => filters));
  const values = combineLatest({
    type: params.type,
    rating: params.rating,
    page: params.page,
  });

  const dividers = useDividers();
  const { shown } = dividers;
</script>

<PageTitle title={m.page_title_ratings()} />

<ListItemsPage
  values={$values}
  read={(current) =>
    useRatingsItems({
      values: current,
      watched: params.watched,
      replacePage: params.replacePage,
    })}
  coverChoice={{ selected: 'ratings' }}
  emptyText={toEmptyText}
>
  {#snippet toolbar({ reading, host })}
    <RatingsToolbar
      {params}
      {dividers}
      itemCount={toKnownItemCount(reading)}
      {host}
    />
  {/snippet}
  {#snippet grid(rows, current, resetKey)}
    <DividedPosterGrid
      items={rows}
      divided={$shown}
      {resetKey}
      dayOf={(row) => row.entry.ratedAt}
      key={(row) => row.entry.key}
      art={current.type === 'episodes' ? 'fanart' : undefined}
    >
      {#snippet item(row, art)}
        <RatingGridCard {row} {art} />
      {/snippet}
    </DividedPosterGrid>
  {/snippet}
</ListItemsPage>
