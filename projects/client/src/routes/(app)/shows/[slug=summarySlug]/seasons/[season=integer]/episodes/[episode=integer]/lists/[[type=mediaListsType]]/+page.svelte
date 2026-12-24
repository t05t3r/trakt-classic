<script lang="ts">
  import EpisodeListsPage from '$lib/sections/summary/EpisodeListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<EpisodeListsPage
  slug={params.slug}
  season={Number(params.season)}
  episode={Number(params.episode)}
  type={params.type ?? 'personal'}
/>
