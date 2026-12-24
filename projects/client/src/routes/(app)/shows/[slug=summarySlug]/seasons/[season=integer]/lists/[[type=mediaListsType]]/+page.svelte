<script lang="ts">
  import SeasonListsPage from '$lib/sections/summary/SeasonListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<SeasonListsPage
  slug={params.slug}
  season={Number(params.season)}
  type={params.type ?? 'personal'}
/>
