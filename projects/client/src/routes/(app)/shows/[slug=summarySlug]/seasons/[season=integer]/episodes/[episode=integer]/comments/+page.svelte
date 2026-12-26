<script lang="ts">
  import MediaCommentsPage from '$lib/sections/summary/MediaCommentsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MediaCommentsPage
  address={{
    type: 'episode',
    slug: params.slug,
    season: Number(params.season),
    episode: Number(params.episode),
  }}
/>
