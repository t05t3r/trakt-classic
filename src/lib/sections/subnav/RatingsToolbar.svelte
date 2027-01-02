<script lang="ts">
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { RATING_VALUES } from '$lib/features/media-actions/RATING_VALUES.ts';
  import { toRatingLabel } from '$lib/features/media-actions/toRatingLabel.ts';
  import { RATINGS_TYPES } from '$lib/features/ratings/RATINGS_TYPES.ts';
  import DividersToggle from './_internal/DividersToggle.svelte';
  import ItemCountStat from '$lib/components/stats/ItemCountStat.svelte';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import type { RatingsToolbarProps } from './_internal/RatingsToolbarProps.ts';
  import { TYPE_LABELS } from './_internal/TYPE_LABELS.ts';
  import TypeMenu from './_internal/TypeMenu.svelte';
  import SubnavToolbar from './SubnavToolbar.svelte';
  import TitleFilter from './TitleFilter.svelte';

  const TYPE_CHOICES = toChoices(RATINGS_TYPES, TYPE_LABELS);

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
  const states = $derived(params.states);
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
      <ItemCountStat itemCount={count} labelShown="wide" />
    {/if}
  {/snippet}
  {#snippet options()}
    <PanelChoiceMenu
      label={m.label_rating_filter()}
      prefix={m.button_label_rating_filter()}
      value={$rating}
      allValue="all"
      choices={RATING_CHOICES}
      all={m.button_text_rating_all()}
      onChange={params.setRating}
    />
  {/snippet}
  {#snippet end()}
    <DividersToggle {dividers} />
    <TitleFilter terms={params.terms} />
    <WatchedFilterMenu states={$states} onChange={params.setStates} />
  {/snippet}
</SubnavToolbar>

