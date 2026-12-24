<script lang="ts">
  import SearchResultsPage from '$lib/sections/search/SearchResultsPage.svelte';
  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
</script>

<SearchResultsPage type={data.type} />
