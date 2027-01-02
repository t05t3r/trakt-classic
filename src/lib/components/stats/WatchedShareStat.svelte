<script lang="ts">
  import SharePie from '$lib/components/progress/SharePie.svelte';
  import CountStat from '$lib/components/stats/CountStat.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toFlooredPercentage } from '$lib/utils/formatting/number/toFlooredPercentage.ts';
  import type { WatchedShareStatProps } from './WatchedShareStatProps.ts';

  const { completed, total, underCount }: WatchedShareStatProps = $props();
</script>

{#snippet pie(className: string)}
  <SharePie {completed} {total} class={className} />
{/snippet}

<CountStat
  glyph={pie}
  size="lg"
  value={toFlooredPercentage({ value: completed, total })}
  label={m.text_lists_watched()}
  {underCount}
/>
