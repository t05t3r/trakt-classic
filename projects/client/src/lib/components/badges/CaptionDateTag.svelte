<script lang="ts">
  import FormattedDate from '$lib/components/stats/FormattedDate.svelte';
  import type { FormattedDateProps } from '$lib/components/stats/FormattedDateProps.ts';
  import { isKnownDate } from '$lib/utils/date/isKnownDate.ts';
  import { useHydrated } from '$lib/utils/hydration/hydration.ts';
  import CaptionTag from './CaptionTag.svelte';

  const { date, pattern, swap }: FormattedDateProps = $props();

  const hydrated = useHydrated();
</script>

<!-- The time is the viewer's, which the server cannot know. -->
{#if $hydrated && isKnownDate(date)}
  <CaptionTag>
    <FormattedDate {date} {pattern} {swap} />
  </CaptionTag>
{/if}
