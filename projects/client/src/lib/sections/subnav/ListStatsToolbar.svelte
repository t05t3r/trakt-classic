<script lang="ts" generics="T extends ListDisplayType">
  import CountStat from '$lib/components/stats/CountStat.svelte';
  import HumanizedMinutes from '$lib/components/stats/HumanizedMinutes.svelte';
  import { GENRES } from '$lib/features/filters/GENRES.ts';
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import ListSocialStats from '$lib/features/lists/components/ListSocialStats.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { isListSortKey } from '$lib/features/lists/isListSortKey.ts';
  import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
  import { isDefaultSort } from '$lib/features/view-params/isDefaultSort.ts';
  import type { ListDisplayType } from '$lib/features/lists/LIST_TYPES.ts';
  import { toListTypeSegment } from '$lib/features/lists/toListTypeSegment.ts';
  import { toKnownItemCount } from '$lib/features/paging/toKnownItemCount.ts';
  import type { SortBy } from '$lib/models/SortBy.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import { toPercentage } from '$lib/utils/formatting/number/toPercentage.ts';
  import { toTranslatedGenre } from '$lib/utils/formatting/string/toTranslatedGenre.ts';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import IconClockPlay from '@tabler/icons-svelte/icons/clock-play';
  import ItemCountStat from '$lib/components/stats/ItemCountStat.svelte';
  import type {
    ListStatsReading,
    ListStatsToolbarProps,
  } from './_internal/ListStatsToolbarProps.ts';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import PanelSortControls from './_internal/PanelSortControls.svelte';
  import { TYPE_LABELS } from './_internal/TYPE_LABELS.ts';
  import TypeMenu from './_internal/TypeMenu.svelte';
  import SubnavToolbar from './SubnavToolbar.svelte';

  const SORT_LABELS: Record<SortBy, () => string> = {
    rank: m.button_text_sort_rank,
    added: m.button_text_sort_added_date,
    title: m.button_text_sort_title,
    released: m.button_text_sort_release_date,
    runtime: m.button_text_sort_runtime,
    popularity: m.button_text_sort_popularity,
    percentage: m.button_text_sort_rating,
    votes: m.button_text_sort_votes,
    my_rating: m.button_text_sort_my_rating,
  };

  const GENRE_CHOICES = GENRES.map((genre) => ({
    value: genre,
    label: toTranslatedGenre(genre),
  }));

  const SORT_CHOICES = LIST_SORT.sorts.map(({ by }) => ({
    value: by,
    label: SORT_LABELS[by](),
  }));

  const { params, hasWatchedShare, watched, reading, socialCounts, host }:
    ListStatsToolbarProps<T> = $props();

  const sort = $derived(params.sort);
  const type = $derived(params.type);
  const genre = $derived(params.genre);
  const watchedFilter = $derived(params.watched);

  const isSortChanged = $derived(!isDefaultSort($sort, params.sorts));

  // A List's own sort in a key the menu lacks leads the menu as List order.
  const sortChoices = $derived.by(() => {
    const [own] = params.sorts;
    if (isListSortKey(own.by)) return SORT_CHOICES;

    return [
      { value: own.by, label: m.button_text_sort_list_order() },
      ...SORT_CHOICES,
    ];
  });

  const typeChoices = $derived(
    params.types.map((value) => ({
      value,
      label: TYPE_LABELS[toListTypeSegment(value)](),
    })),
  );

  // Undefined while it may still land; null for no runtime.
  const toRuntime = (
    { status, pages, minutes, listMinutes }: ListStatsReading,
  ) => {
    if (listMinutes !== undefined) return listMinutes;
    if (status.kind === 'error') return null;
    if (pages.total === undefined) return undefined;
    // Past one page, the loaded items are not the List, so no runtime shows.
    if (pages.total > 1) return null;
    // A page past the last reads as loading, its empty minutes not the List's.
    if (status.kind === 'loading') return undefined;

    return minutes;
  };

  const figures = $derived.by(() => {
    const items = toKnownItemCount(reading);
    const runtime = reading && toRuntime(reading);
    // The share is of the item count, so none reads without one.
    const share = hasWatchedShare && items !== null ? watched : null;
    if (items === undefined || runtime === undefined || share === undefined) {
      return undefined;
    }

    return { items, runtime, share };
  });
</script>

<SubnavToolbar {host} {figures}>
  {#snippet start()}
    <TypeMenu
      value={$type}
      allValue={null}
      choices={typeChoices}
      onChange={params.setType}
    />
    <PanelChoiceMenu
      label={m.label_list_genre()}
      triggerLabel={(shown) => m.button_label_list_genre({ genre: shown })}
      value={$genre}
      allValue={null}
      choices={GENRE_CHOICES}
      all={m.button_text_genre_all()}
      onChange={params.setGenre}
      isLimited
    />
  {/snippet}
  {#snippet stats({ items, runtime, share })}
    {#if share !== null}
      <CountStat
        icon={IconCheck}
        size="lg"
        value={toPercentage(share.percentage / 100)}
        label={m.text_lists_watched()}
        underCount={m.text_lists_watched_count({
          watched: toGroupedNumber(share.watched),
          count: toGroupedNumber(share.count),
        })}
      />
    {/if}
    {#if runtime !== null}
      {#snippet runtimeValue()}
        <HumanizedMinutes minutes={runtime} />
      {/snippet}
      <CountStat
        icon={IconClockPlay}
        size="lg"
        value={runtimeValue}
        label={m.text_lists_runtime()}
      />
    {/if}
    {#if items !== null}
      <ItemCountStat itemCount={items} />
    {/if}
    {#if socialCounts}
      <ListSocialStats counts={socialCounts} />
    {/if}
  {/snippet}
  {#snippet options()}
    <PanelSortControls
      value={$sort.by}
      choices={sortChoices}
      onSelect={params.selectSort}
      pressed={$sort.how === 'desc'}
      onReverse={params.reverseSort}
      changed={isSortChanged}
    />
  {/snippet}
  {#snippet end()}
    <WatchedFilterMenu
      value={$watchedFilter}
      onValueChange={params.setWatched}
    />
  {/snippet}
</SubnavToolbar>
