<script lang="ts">
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import CountStat from '$lib/components/stats/CountStat.svelte';
  import { HISTORY_TYPES } from '$lib/features/history/HISTORY_TYPES.ts';
  import RenderFor from '$lib/guards/RenderFor.svelte';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import DateRangeButton from './_internal/DateRangeButton.svelte';
  import DividersToggle from './_internal/DividersToggle.svelte';
  import type { HistoryToolbarProps } from './_internal/HistoryToolbarProps.ts';
  import ItemCountStat from '$lib/components/stats/ItemCountStat.svelte';
  import { TYPE_LABELS } from './_internal/TYPE_LABELS.ts';
  import TypeMenu from './_internal/TypeMenu.svelte';
  import SubnavToolbar from './SubnavToolbar.svelte';

  const TYPE_CHOICES = toChoices(HISTORY_TYPES, TYPE_LABELS);

  const { params, dividers, itemCount, totals, host }: HistoryToolbarProps =
    $props();

  const type = $derived(params.type);
  const item = $derived(params.item);

  // Null for a stat left out; the totals' item count, where they hold one, over the read's.
  const figures = $derived(
    itemCount === undefined || totals === undefined ? undefined : {
      items: totals?.items ?? itemCount,
      plays: totals?.plays ?? null,
    },
  );
</script>

<SubnavToolbar {host} {figures}>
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
  {#snippet stats({ items, plays })}
    {#if items !== null}
      <ItemCountStat itemCount={items} labelShown="wide" />
    {/if}
    {#if plays !== null}
      <CountStat
        icon={IconCheck}
        size="lg"
        value={toGroupedNumber(plays)}
        label={countText.word({ count: plays, unit: 'playsTitle' })}
        labelShown="wide"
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
