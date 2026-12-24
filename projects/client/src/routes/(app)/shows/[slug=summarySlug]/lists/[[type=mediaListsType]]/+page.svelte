<script lang="ts">
  import ShowListsPage from '$lib/sections/summary/ShowListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<ShowListsPage slug={params.slug} type={params.type ?? 'personal'} />
