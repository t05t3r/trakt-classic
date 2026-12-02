<script lang="ts">
  import ListDetailPage from '$lib/sections/lists/ListDetailPage.svelte';
  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
</script>

<ListDetailPage list={data.list} summary={data.summary} />
