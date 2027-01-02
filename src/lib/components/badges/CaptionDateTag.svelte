<script lang="ts">
  import FormattedDate from '$lib/components/stats/FormattedDate.svelte';
  import type { FormattedDateProps } from '$lib/components/stats/FormattedDateProps.ts';
  import { isKnownDate } from '$lib/utils/date/isKnownDate.ts';
  import CaptionTag from './CaptionTag.svelte';

  const { date, pattern, swap }: FormattedDateProps = $props();
</script>

{#if isKnownDate(date)}
  <CaptionTag>
    <FormattedDate {date} {pattern} {swap} />
  </CaptionTag>
{/if}
