<script lang="ts">
  import FormattedDate from '$lib/components/stats/FormattedDate.svelte';
  import HumanizedMinutes from '$lib/components/stats/HumanizedMinutes.svelte';
  import type { SortValueProps } from './_internal/SortValueProps.ts';

  const { value }: SortValueProps = $props();
</script>

{#if value?.kind === 'date'}
  <FormattedDate date={value.date} pattern={value.pattern} swap={false} />
{:else if value?.kind === 'minutes'}
  <HumanizedMinutes minutes={value.minutes} swap={false} />
{:else if value?.kind === 'text'}
  {value.text}
{/if}
