<script lang="ts">
  import PeoplePage from '$lib/sections/summary/PeoplePage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<PeoplePage
  address={{
    type: 'episode',
    slug: params.slug,
    season: Number(params.season),
    episode: Number(params.episode),
  }}
/>
