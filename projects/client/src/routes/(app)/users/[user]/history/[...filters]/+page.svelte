<script lang="ts">
  import HistoryPage from '$lib/sections/history/HistoryPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<HistoryPage filters={params.filters} />
