<script lang="ts">
  import MediaListsPage from '$lib/sections/summary/MediaListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MediaListsPage
  address={{ type: 'movie', slug: params.slug }}
  type={params.type ?? 'personal'}
/>
