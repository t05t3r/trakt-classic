<script lang="ts">
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { RATING_VALUES } from '$lib/features/media-actions/RATING_VALUES.ts';
  import { toRatingLabel } from '$lib/features/media-actions/toRatingLabel.ts';
  import { RATINGS_TYPES } from '$lib/features/ratings/RATINGS_TYPES.ts';
  import DividersToggle from './_internal/DividersToggle.svelte';
  import ItemCountStat from './ItemCountStat.svelte';
  import PanelChoiceMenu from './_internal/PanelChoiceMenu.svelte';
  import type { RatingsToolbarProps } from './_internal/RatingsToolbarProps.ts';
  import { toTypeChoices } from './_internal/toTypeChoices.ts';
  import TypeMenu from './_internal/TypeMenu.svelte';
  import SubnavToolbar from './SubnavToolbar.svelte';

  const TYPE_CHOICES = toTypeChoices(RATINGS_TYPES);

  const RATING_CHOICES = RATING_VALUES.toReversed().map((value) => ({
    value,
    label: m.text_rating_choice({
      rating: value,
      label: toRatingLabel(Number(value)),
    }),
  }));

  const { params, dividers, itemCount, host }: RatingsToolbarProps = $props();

  const type = $derived(params.type);
  const rating = $derived(params.rating);
  const watched = $derived(params.watched);
</script>

<SubnavToolbar {host} figures={itemCount}>
  {#snippet start()}
    <TypeMenu
      value={$type}
      allValue="all"
      choices={TYPE_CHOICES}
      onChange={params.setType}
    />
  {/snippet}
  {#snippet stats(count)}
    {#if count !== null}
      <ItemCountStat itemCount={count} wideLabel />
    {/if}
  {/snippet}
  {#snippet options()}
    <PanelChoiceMenu
      label={m.label_rating_filter()}
      triggerLabel={(shown) => m.button_label_rating_filter({ rating: shown })}
      value={$rating}
      allValue="all"
      choices={RATING_CHOICES}
      all={m.button_text_rating_all()}
      onChange={params.setRating}
    />
  {/snippet}
  {#snippet end()}
    <DividersToggle {dividers} />
    <WatchedFilterMenu value={$watched} onValueChange={params.setWatched} />
  {/snippet}
</SubnavToolbar>

