<script lang="ts">
  import CountStat from '$lib/components/stats/CountStat.svelte';
  import { HISTORY_TYPES } from '$lib/features/history/HISTORY_TYPES.ts';
  import RenderFor from '$lib/guards/RenderFor.svelte';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import DateRangeButton from './_internal/DateRangeButton.svelte';
  import DividersToggle from './_internal/DividersToggle.svelte';
  import type { HistoryToolbarProps } from './_internal/HistoryToolbarProps.ts';
  import ItemCountStat from './_internal/ItemCountStat.svelte';
  import { toTypeChoices } from './_internal/toTypeChoices.ts';
  import TypeMenu from './_internal/TypeMenu.svelte';
  import SubnavToolbar from './SubnavToolbar.svelte';

  const TYPE_CHOICES = toTypeChoices(HISTORY_TYPES);

  const {
    params,
    dividers,
    itemCount,
    plays,
    isPlaysBlank,
    host,
  }: HistoryToolbarProps = $props();

  const type = $derived(params.type);
  const item = $derived(params.item);
  const shownPlays = $derived(isPlaysBlank ? undefined : plays);
</script>

<SubnavToolbar {host}>
  {#snippet start()}
    <TypeMenu
      value={$type}
      allValue="all"
      choices={TYPE_CHOICES}
      onChange={params.setType}
      onRepick={$item ? () => params.setType($type) : undefined}
    />
    <RenderFor audience="all" device={['tablet-sm', 'tablet-lg', 'desktop']}>
      <DateRangeButton {params} />
    </RenderFor>
  {/snippet}
  {#snippet stats()}
    <ItemCountStat {itemCount} wideLabel />
    {#if plays !== undefined}
      <CountStat
        icon={IconCheck}
        size="lg"
        value={shownPlays === undefined ? '' : toGroupedNumber(shownPlays)}
        label={countText.word({ count: shownPlays, unit: 'playsTitle' })}
        wideLabel={shownPlays !== undefined}
      />
    {/if}
  {/snippet}
  {#snippet end()}
    <!-- Phones keep the date range out of the gear's panel. -->
    <RenderFor audience="all" device={['mobile']}>
      <DateRangeButton {params} />
    </RenderFor>
    <DividersToggle {dividers} />
  {/snippet}
</SubnavToolbar>
