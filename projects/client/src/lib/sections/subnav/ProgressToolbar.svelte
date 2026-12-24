<script lang="ts">
  import CountStat from '$lib/components/stats/CountStat.svelte';
  import HumanizedMinutes from '$lib/components/stats/HumanizedMinutes.svelte';
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { DEFAULT_PROGRESS_VIEW } from '$lib/features/progress/DEFAULT_PROGRESS_VIEW.ts';
  import {
    PROGRESS_SORTS,
    type ProgressView,
  } from '$lib/features/progress/PROGRESS_SORTS.ts';
  import { isDefaultSort } from '$lib/features/view-params/isDefaultSort.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { toFlooredPercentage } from '$lib/utils/formatting/number/toFlooredPercentage.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import IconClockPlay from '@tabler/icons-svelte/icons/clock-play';
  import ItemCountStat from '$lib/components/stats/ItemCountStat.svelte';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import PanelSortControls from './_internal/PanelSortControls.svelte';
  import type { ProgressToolbarProps } from './_internal/ProgressToolbarProps.ts';
  import SubnavToolbar from './SubnavToolbar.svelte';

  const VIEW_CHOICES: ReadonlyArray<{ value: ProgressView; label: string }> = [
    { value: 'watched', label: m.text_progress_view_watched() },
    { value: 'dropped', label: m.text_progress_view_dropped() },
  ];

  // Renamed: inside the `stats` snippet below, the name types as the snippet.
  const { params, stats: sums, host }: ProgressToolbarProps = $props();

  const filters = $derived(params.filters);
  const watched = $derived(params.watched);

  const isViewChanged = $derived($filters.view !== DEFAULT_PROGRESS_VIEW);
  const isSortChanged = $derived(
    !isDefaultSort($filters.sort, PROGRESS_SORTS[$filters.view]),
  );

  const sortChoices = $derived(
    PROGRESS_SORTS[$filters.view].map(({ by, label }) => ({
      value: by,
      label: label(),
    })),
  );
</script>

<SubnavToolbar {host} figures={sums}>
  {#snippet start()}
    <PanelChoiceMenu
      label={m.label_progress_view()}
      triggerLabel={(view) => m.button_label_progress_view({ view })}
      value={$filters.view}
      choices={VIEW_CHOICES}
      onChange={params.setView}
      changed={isViewChanged}
    />
  {/snippet}
  {#snippet stats(totals)}
    {#if totals !== null}
      {#snippet timeLeft()}
        <HumanizedMinutes minutes={totals.minutesLeft} />
      {/snippet}
      <CountStat
        icon={IconCheck}
        size="lg"
        value={toFlooredPercentage({
          value: totals.completed,
          total: totals.aired,
        })}
        label={m.text_lists_watched()}
        underCount={m.text_progress_episodes_of({
          completed: toGroupedNumber(totals.completed),
          aired: toGroupedNumber(totals.aired),
        })}
      />
      <CountStat
        icon={IconClockPlay}
        size="lg"
        value={timeLeft}
        label={m.text_progress_time_left()}
        underCount={countText.of({
          count: totals.aired - totals.completed,
          unit: 'episodes',
        })}
      />
      <ItemCountStat itemCount={totals.shows} unit="shows" labelShown="wide" />
    {/if}
  {/snippet}
  {#snippet options()}
    <PanelSortControls
      value={$filters.sort.by}
      choices={sortChoices}
      onSelect={params.selectSort}
      pressed={$filters.sort.how === 'desc'}
      onReverse={params.reverseSort}
      changed={isSortChanged}
    />
  {/snippet}
  {#snippet end()}
    <WatchedFilterMenu value={$watched} onValueChange={params.setWatched} />
  {/snippet}
</SubnavToolbar>
