<script lang="ts">
  import DividedPosterGrid from '$lib/components/media/DividedPosterGrid.svelte';
  import { toEmptyViewText } from '$lib/features/filters/toEmptyViewText.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toKnownItemCount } from '$lib/features/paging/toKnownItemCount.ts';
  import RatingGridCard from '$lib/features/ratings/components/RatingGridCard.svelte';
  import {
    type RatingsItemsValues,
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

  const toOwnEmptyText = ({ type, rating, term }: RatingsItemsValues) =>
    type === 'all' && rating === 'all' && term === ''
      ? m.list_placeholder_ratings()
      : m.text_lists_empty_filtered();

  const params = useRatingsParams(fromRune(() => filters));
  const values = combineLatest({
    type: params.type,
    rating: params.rating,
    hidden: params.hidden,
    term: params.terms.term,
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
      states: params.states,
      replacePage: params.replacePage,
    })}
  coverChoice={{ selected: 'ratings' }}
  hiddenHeading={m.page_title_ratings()}
  emptyText={(current, reading) =>
    toEmptyViewText({ reading, own: toOwnEmptyText(current) })}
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
