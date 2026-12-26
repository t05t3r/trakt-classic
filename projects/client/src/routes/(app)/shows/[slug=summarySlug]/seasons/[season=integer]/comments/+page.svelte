<script lang="ts">
  import MediaCommentsPage from '$lib/sections/summary/MediaCommentsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MediaCommentsPage
  address={{
    type: 'season',
    slug: params.slug,
    season: Number(params.season),
  }}
/>
