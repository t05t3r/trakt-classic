<script lang="ts">
  import CountStat from '#lib/components/stats/CountStat.svelte';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import IconVersions from '@tabler/icons-svelte/icons/versions';
  import type { ItemCountStatProps } from './ItemCountStatProps.ts';

  const { itemCount, unit = 'items', icon = IconVersions, ...stat }: ItemCountStatProps = $props();
</script>

<CountStat
  {...stat}
  {icon}
  value={toGroupedNumber(itemCount)}
  label={countText.word({ count: itemCount, unit })}
/>
