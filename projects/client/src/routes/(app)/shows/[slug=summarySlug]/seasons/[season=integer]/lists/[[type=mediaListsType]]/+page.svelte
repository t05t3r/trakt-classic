<script lang="ts">
  import MediaListsPage from '$lib/sections/summary/MediaListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MediaListsPage
  address={{
    type: 'season',
    slug: params.slug,
    season: Number(params.season),
  }}
  type={params.type ?? 'personal'}
/>
