<script lang="ts">
  import CalendarPage from '$lib/sections/calendar/CalendarPage.svelte';
  import type { LayoutProps } from './$types';

  const { data, children }: LayoutProps = $props();
</script>

<!-- Mounted here, once for every calendar route, so a week or tab move keeps the page and its last count. -->
<CalendarPage week={data.week} />
{@render children()}
