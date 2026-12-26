<script lang="ts">
  import MediaListsPage from '$lib/sections/summary/MediaListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MediaListsPage
  address={{
    type: 'episode',
    slug: params.slug,
    season: Number(params.season),
    episode: Number(params.episode),
  }}
  type={params.type ?? 'personal'}
/>
